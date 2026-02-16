import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Heart, Download, PanelLeft, Info, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { GeneratingOverlay } from "@/components/GeneratingOverlay";
import { CustomToast } from "@/components/CustomToast";
import { DashboardSidebar } from "@/components/dashboard/Sidebar";
import { GradientInput } from "@/components/dashboard/GradientInput";
import { videoAPI, convertSliderToDuration } from "@/utils/api";
import { useAuth } from "@/contexts/AuthContext";
import { VideoService } from "@/services/videoService";
import profilePhoto from "@/assets/profile-photo.svg";

type DashboardView = "form" | "video";

interface VideoHistoryItem {
  id: string;
  topic: string;
  videoUrl: string;
  isFavorite: boolean;
  createdAt: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, userProfile, loading, refreshUserProfile } = useAuth();
  
  // Debug: Log user data (only in development)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('User data:', user);
      console.log('User profile:', userProfile);
      console.log('Loading state:', loading);
      console.log('User metadata:', user?.user_metadata);
    }
  }, [user?.id, userProfile, loading]);
  
  // Force profile refresh when dashboard loads (if user exists)
  useEffect(() => {
    if (user && !userProfile && !loading) {
      console.log('Dashboard loaded - forcing profile refresh');
      refreshUserProfile();
    }
  }, [user, userProfile, loading, refreshUserProfile]);

  // Load user videos and generation count from Supabase
  useEffect(() => {
    const loadUserData = async () => {
      if (user?.id && !loading) {
        setVideosLoading(true);
        try {
          console.log('Loading user data for user:', user.id);
          
          // Load user videos
          const { data: videos, error: videosError } = await VideoService.getUserVideos(user.id);
          
          if (videosError) {
            console.error('Error loading videos:', videosError);
            showToast('Failed to load video history', 'error');
          } else {
            console.log('Videos loaded:', videos);
            const videoHistoryItems: VideoHistoryItem[] = (videos || []).map(video => ({
              id: video.id,
              topic: video.topic,
              videoUrl: video.video_url,
              isFavorite: video.is_favorite,
              createdAt: video.created_at
            }));
            setVideoHistory(videoHistoryItems);
          }
          
          // Load current month's video generation count
          const { count: monthlyCount, error: countError } = await VideoService.getMonthlyVideoCount(user.id);
          
          if (countError) {
            console.error('Error loading video count:', countError);
          } else {
            console.log('Monthly video count:', monthlyCount);
            setVideosGeneratedThisMonth(monthlyCount);
          }
          
        } catch (error) {
          console.error('Error loading user data:', error);
          showToast('Failed to load user data', 'error');
        } finally {
          setVideosLoading(false);
        }
      }
    };

    loadUserData();
  }, [user?.id, loading]);
  
  // Redirect to login if no user and not loading
  useEffect(() => {
    if (!loading && !user) {
      navigate("/");
    }
  }, [loading, user, navigate]);
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState(2); // Default to 2 minutes
  const [detailLevel, setDetailLevel] = useState<"low" | "medium" | "high">("low"); // Default to basic
  const [view, setView] = useState<DashboardView>("form");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<"error" | "success">("error");
  const [liked, setLiked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoHistory, setVideoHistory] = useState<VideoHistoryItem[]>([]);
  const [videosLoading, setVideosLoading] = useState(true);
  
  // Video generation limit tracking
  const [videosGeneratedThisMonth, setVideosGeneratedThisMonth] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [planPopupOpen, setPlanPopupOpen] = useState(false);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressTarget = useRef(0);

  // Reset video generation count when month changes
  useEffect(() => {
    const now = new Date();
    if (now.getMonth() !== currentMonth) {
      setCurrentMonth(now.getMonth());
      setVideosGeneratedThisMonth(0);
    }
  }, [currentMonth]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setPlanPopupOpen(false);
    };

    if (planPopupOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [planPopupOpen]);

  // Listen for generate view request from sidebar
  useEffect(() => {
    const handleShowGenerateView = () => {
      setView("form");
      setTopic(""); // Clear the topic field when navigating to generate view
      // Scroll to top of page
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('showGenerateView', handleShowGenerateView);
    return () => window.removeEventListener('showGenerateView', handleShowGenerateView);
  }, []);

  const showToast = useCallback((msg: string, type: "error" | "success" = "error") => {
    // Hide any existing toast first
    setToastVisible(false);
    
    // Show new toast after a brief delay to ensure smooth transition
    setTimeout(() => {
      setToastMsg(msg);
      setToastType(type);
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 4000);
    }, 100);
  }, []);

  // Smooth progress animation
  const animateProgressTo = useCallback((target: number) => {
    progressTarget.current = target;
    if (progressInterval.current) clearInterval(progressInterval.current);
    progressInterval.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= progressTarget.current) {
          if (progressInterval.current) clearInterval(progressInterval.current);
          return progressTarget.current;
        }
        return prev + 1;
      });
    }, 80);
  }, []);

  useEffect(() => {
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, []);

  // Functions to handle video operations with Supabase
  const deleteVideo = async (id: string) => {
    try {
      const { error } = await VideoService.deleteVideo(id);
      if (error) {
        console.error('Error deleting video:', error);
        showToast('Failed to delete video', 'error');
      } else {
        setVideoHistory(prev => prev.filter(video => video.id !== id));
        showToast('Video deleted successfully', 'success');
      }
    } catch (error) {
      console.error('Error deleting video:', error);
      showToast('Failed to delete video', 'error');
    }
  };

  const renameVideo = async (id: string, newName: string) => {
    try {
      const { data, error } = await VideoService.updateVideo(id, { topic: newName });
      if (error) {
        console.error('Error renaming video:', error);
        showToast('Failed to rename video', 'error');
      } else {
        setVideoHistory(prev => 
          prev.map(video => 
            video.id === id ? { ...video, topic: newName } : video
          )
        );
        showToast('Video renamed successfully', 'success');
      }
    } catch (error) {
      console.error('Error renaming video:', error);
      showToast('Failed to rename video', 'error');
    }
  };

  const toggleFavorite = async (id: string) => {
    try {
      const { data, error } = await VideoService.toggleFavorite(id);
      if (error) {
        console.error('Error toggling favorite:', error);
        showToast('Failed to update favorite status', 'error');
      } else {
        setVideoHistory(prev => 
          prev.map(video => 
            video.id === id ? { ...video, isFavorite: data?.is_favorite || false } : video
          )
        );
        const action = data?.is_favorite ? 'added to' : 'removed from';
        showToast(`Video ${action} favorites`, 'success');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      showToast('Failed to update favorite status', 'error');
    }
  };

  const shareVideo = (url: string) => {
    console.log('Sharing video URL:', url);
    if (navigator.share) {
      navigator.share({
        title: 'Check out this video',
        url: url
      }).then(() => {
        showToast('Video shared successfully!', 'success');
      }).catch((error) => {
        console.error('Sharing failed:', error);
        showToast('Failed to share video');
      });
    } else {
      navigator.clipboard.writeText(url).then(() => {
        showToast('Link copied to clipboard!', 'success');
      }).catch(() => {
        showToast('Failed to copy link');
      });
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      showToast("Please enter a topic to generate a video.");
      return;
    }

    // Check video generation limit using Supabase count
    if (user?.id) {
      const { count: currentCount } = await VideoService.getMonthlyVideoCount(user.id);
      
      if (currentCount >= 5) {
        showToast("You've reached your monthly video generation limit. Please upgrade your plan.");
        setTimeout(() => navigate("/plans"), 2000);
        return;
      }
      
      // Update the local count
      setVideosGeneratedThisMonth(currentCount);
    } else {
      // Fallback for non-authenticated users
      if (videosGeneratedThisMonth >= 5) {
        showToast("You've reached your monthly video generation limit. Please upgrade your plan.");
        setTimeout(() => navigate("/plans"), 2000);
        return;
      }
    }

    // Validate duration and detail level combinations
    if (duration === 0) {
      showToast("Please select at least 2 minutes duration.");
      return;
    }

    if (duration > 5 && detailLevel === "low") {
      showToast("Basic content is not available for duration above 5 minutes.");
      return;
    }

    if (duration >= 15 && duration <= 20 && detailLevel === "medium") {
      showToast("Medium content is not available for 15-20 minutes duration.");
      return;
    }

    if (detailLevel === "medium" && (duration < 5 || duration > 15)) {
      showToast("Medium content is only available for 5-15 minutes duration.");
      return;
    }

    if (detailLevel === "high" && (duration < 15 || duration > 20)) {
      showToast("High detail content is only available for 15-20 minutes duration.");
      return;
    }

    setGenerating(true);
    setProgress(0);

    try {
      const actualDuration = convertSliderToDuration(duration);

      animateProgressTo(30);
      const contentData = await videoAPI.generateContent(topic, actualDuration, detailLevel);

      animateProgressTo(65);
      const videoData = await videoAPI.generateVideo(contentData.content, contentData.presentation_path);

      animateProgressTo(95);
      const url = videoAPI.getVideoUrl(videoData.video_path);
      setVideoUrl(url);

      // Save to Supabase and update history
      if (user?.id) {
        try {
          const { data: savedVideo, error } = await VideoService.saveVideo({
            user_id: user.id,
            topic: topic,
            video_url: url,
            duration: actualDuration,
            detail_level: detailLevel
          });

          if (error) {
            console.error('Error saving video to database:', error);
            showToast('Video generated but failed to save to history', 'error');
          } else {
            console.log('Video saved to database:', savedVideo);
            // Add to local history
            setVideoHistory((prev) => [{
              id: savedVideo.id,
              topic: savedVideo.topic,
              videoUrl: savedVideo.video_url,
              isFavorite: savedVideo.is_favorite,
              createdAt: savedVideo.created_at
            }, ...prev]);
          }
        } catch (saveError) {
          console.error('Error saving video:', saveError);
          showToast('Video generated but failed to save to history', 'error');
        }
      } else {
        // Fallback to local storage if not authenticated
        setVideoHistory((prev) => [{
          id: Date.now().toString(),
          topic: topic,
          videoUrl: url,
          isFavorite: false,
          createdAt: new Date().toISOString()
        }, ...prev]);
      }
      
      // Update video generation count
      const { count: monthlyCount } = await VideoService.getMonthlyVideoCount(user?.id || '');
      setVideosGeneratedThisMonth(monthlyCount);

      animateProgressTo(100);
      setTimeout(() => {
        setGenerating(false);
        setView("video");
        showToast("Video generated successfully!", "success");
      }, 600);
    } catch (error) {
      if (progressInterval.current) clearInterval(progressInterval.current);
      setGenerating(false);
      setProgress(0);
      showToast(error instanceof Error ? error.message : "Generation failed. Please try again.");
    }
  };

  const handleGenerateNew = () => {
    setView("form");
    setTopic("");
    setLiked(false);
    setVideoUrl("");
  };

  const handleSelectVideo = (videoTopic: string) => {
    // Check if it's in history
    const historyItem = videoHistory.find((v) => v.topic === videoTopic);
    if (historyItem) {
      // Just set the video and view, don't set the topic field
      setVideoUrl(historyItem.videoUrl);
      setView("video");
      setLiked(false);
      return;
    }
    setTopic(videoTopic);
    handleGenerateFromTopic(videoTopic);
  };

  const handleGenerateFromTopic = async (selectedTopic: string) => {
    setGenerating(true);
    setProgress(0);
    try {
      const actualDuration = convertSliderToDuration(duration);
      animateProgressTo(30);
      const contentData = await videoAPI.generateContent(selectedTopic, actualDuration, detailLevel);
      animateProgressTo(65);
      const videoData = await videoAPI.generateVideo(contentData.content, contentData.presentation_path);
      animateProgressTo(95);
      const url = videoAPI.getVideoUrl(videoData.video_path);
      setVideoUrl(url);
      setVideoHistory((prev) => {
        const exists = prev.some((v) => v.topic === selectedTopic);
        if (exists) return prev;
        return [{ id: Date.now().toString(), topic: selectedTopic, videoUrl: url, isFavorite: false, createdAt: new Date().toISOString() }, ...prev];
      });
      animateProgressTo(100);
      setTimeout(() => {
        setGenerating(false);
        setView("video");
        setLiked(false);
      }, 600);
    } catch (error) {
      if (progressInterval.current) clearInterval(progressInterval.current);
      setGenerating(false);
      setProgress(0);
      showToast(error instanceof Error ? error.message : "Generation failed. Please try again.");
    }
  };

  const detailLabels: Record<string, string> = {
    low: "Basic",
    medium: "Medium",
    high: "High",
  };

  const formatDuration = (val: number) => {
    const mins = Math.floor(val);
    const secs = Math.round((val - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSidebarSelect = (topic: string) => {
    const item = videoHistory.find((v) => v.topic === topic);
    if (item) {
      handleSelectVideo(item.topic);
    }
  };

  // Show loading state or redirect
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        open={sidebarOpen}
        videos={videoHistory}
        videosLoading={videosLoading}
        onSelectVideo={handleSidebarSelect}
        onDeleteVideo={deleteVideo}
        onRenameVideo={renameVideo}
        onToggleFavorite={toggleFavorite}
        onShareVideo={shareVideo}
        showToast={showToast}
      />

      <div className="flex-1 flex flex-col">
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            <PanelLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="text-xl font-bold text-foreground">Magic Page</h1>
          
          {/* DEBUG: Check for duplicate profiles */}
          <div className="flex items-center gap-4 ml-auto">
            {/* User Profile in Top Navigation - HEADER PROFILE */}
            {/* TEMPORARILY COMMENTED OUT FOR DEBUGGING
            <div key={`header-profile-${user?.id || 'no-user'}`} id="header-profile" className="flex items-center gap-3 bg-muted rounded-full px-4 py-2 border-2 border-green-500">
              <img 
                src={userProfile?.profile_image_url || profilePhoto} 
                alt="Profile" 
                className="w-8 h-8 rounded-full object-cover" 
                onError={(e) => {
                  e.currentTarget.src = profilePhoto;
                }}
              />
              <div className="flex flex-col items-start min-w-0">
                <span className="text-sm font-medium text-foreground truncate max-w-[120px]">
                  {userProfile?.full_name || user?.user_metadata?.full_name || user?.email || 'User'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {userProfile?.country_code || user?.user_metadata?.country_code ? 
                    (userProfile?.country_code === 'in' || user?.user_metadata?.country_code === 'in' ? 'India' : 
                     userProfile?.country_code?.toUpperCase() || user?.user_metadata?.country_code?.toUpperCase()) : 
                    'Unknown'}
                </span>
              </div>
            </div>
            */}
            
            {/* Plan Info */}
            <div className="relative">
              <div 
                className="flex items-center gap-2 bg-muted rounded-full px-4 py-2 cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setPlanPopupOpen(!planPopupOpen);
                }}
              >
                <Info className="w-4 h-4 text-muted-foreground" />
                <div className="text-sm">
                  {5 - videosGeneratedThisMonth} generations remaining
                </div>
              </div>
              
              {/* Plan Popup */}
              {planPopupOpen && (
                <div 
                  className="absolute right-0 top-full mt-2 w-64 bg-background border border-border rounded-md shadow-lg z-50 py-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-4 py-2">
                    <h3 className="font-semibold text-foreground mb-2">Free Plan</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      You're currently on the free plan with a limit of 5 video generations per month.
                    </p>
                    <button
                      onClick={() => {
                        setPlanPopupOpen(false);
                        navigate("/plans");
                      }}
                      className="w-full py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
                    >
                      Upgrade plan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6">
          {view === "form" ? (
            <div className="w-full max-w-[720px]">
              <div className="rounded-3xl border border-border p-8 mb-6 space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Topic:</p>
                  <GradientInput
                    value={topic}
                    onChange={setTopic}
                    placeholder="What would you like to learn about?"
                  />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Duration:</p>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={0.5}
                    value={duration}
                    onChange={(e) => setDuration(parseFloat(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{formatDuration(duration)}</span>
                    <span>20:00</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Detailed Content:</p>
                  <div className="flex gap-3">
                    {(["low", "medium", "high"] as const).map((level) => (
                      <button
                        key={level}
                        onClick={() => setDetailLevel(level)}
                        className={`flex-1 py-3 rounded-full text-sm font-medium transition-all ${
                          detailLevel === level
                            ? "bg-primary text-primary-foreground"
                            : "border border-border text-foreground hover:bg-muted"
                        }`}
                      >
                        {detailLabels[level]}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Advanced Settings{" "}
                  <span className="inline-block text-xs bg-blue-100 text-blue-600 rounded-full px-2 py-0.5 ml-1">
                    Pro
                  </span>
                </p>
              </div>

              <button
                onClick={handleGenerate}
                className="w-full py-4 rounded-full bg-primary text-primary-foreground text-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Generate
              </button>
            </div>
          ) : (
            <div className="w-full max-w-[720px]">
              {videoUrl ? (
                <div className="rounded-3xl overflow-hidden bg-muted aspect-video mb-4">
                  <video
                    controls
                    className="w-full h-full object-contain"
                    src={videoUrl}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : (
                <div className="rounded-3xl bg-muted aspect-video flex items-center justify-center mb-4">
                  <Play className="w-12 h-12 text-muted-foreground" />
                </div>
              )}
              <p className="text-xs text-red-500 mb-2">
                If video isn't loading, download or go to Generate New and return via History.
              </p>
              <div className="flex items-start justify-between mb-2">
                <h2 className="text-xl font-bold text-foreground truncate max-w-[85%]">{topic}</h2>
                <button onClick={() => setLiked(!liked)}>
                  <Heart className={`w-6 h-6 ${liked ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                </button>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-sm text-foreground">Download</span>
                <span className="inline-block text-xs bg-blue-100 text-blue-600 rounded-full px-2 py-0.5">Pro</span>
                {videoUrl && (
                  <button 
                    onClick={() => {
                      // Create a temporary link element for download
                      const link = document.createElement('a');
                      link.href = videoUrl;
                      link.download = `${topic.replace(/[^a-zA-Z0-9]/g, '_')}_video.mp4`;
                      link.target = '_blank';
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      
                      // Show success message
                      showToast('Download started!', 'success');
                    }}
                    className="ml-auto"
                  >
                    <Download className="w-4 h-4 text-foreground cursor-pointer hover:text-primary transition-colors" />
                  </button>
                )}
              </div>
              <button
                onClick={handleGenerateNew}
                className="w-full py-4 rounded-full bg-primary text-primary-foreground text-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Generate New
              </button>
            </div>
          )}
        </div>
      </div>

      <GeneratingOverlay progress={Math.min(progress, 100)} visible={generating} />
      <CustomToast message={toastMsg} visible={toastVisible} onClose={() => setToastVisible(false)} type={toastType} />
    </div>
  );
};

export default Dashboard;
