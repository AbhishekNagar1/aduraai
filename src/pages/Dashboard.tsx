import { useState, useCallback } from "react";
import { Play, Heart, Download, PanelLeft } from "lucide-react";
import { GeneratingOverlay } from "@/components/GeneratingOverlay";
import { CustomToast } from "@/components/CustomToast";
import { DashboardSidebar } from "@/components/dashboard/Sidebar";
import { GradientInput } from "@/components/dashboard/GradientInput";
import { videoAPI, convertSliderToDuration } from "@/utils/api";

const sampleVideos = [
  "Photosynthesis",
  "Hitler and Nazism",
  "Nationalism in europe",
  "CPU Scheduling Algorithms",
  "Master Method",
  "Foundations of C++",
];

type DashboardView = "form" | "video";

const Dashboard = () => {
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState(10);
  const [detailLevel, setDetailLevel] = useState<"low" | "medium" | "high">("medium");
  const [view, setView] = useState<DashboardView>("form");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<"error" | "success">("error");
  const [liked, setLiked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");

  const showToast = useCallback((msg: string, type: "error" | "success" = "error") => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 4000);
  }, []);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      showToast("Please enter a topic to generate a video.");
      return;
    }

    setGenerating(true);
    setProgress(0);

    try {
      const actualDuration = convertSliderToDuration(duration);

      // Step 1: Generate content
      setProgress(20);
      const contentData = await videoAPI.generateContent(topic, actualDuration, detailLevel);
      setProgress(50);

      // Step 2: Generate video
      const videoData = await videoAPI.generateVideo(contentData.content, contentData.presentation_path);
      setProgress(90);

      // Step 3: Set video URL
      const url = videoAPI.getVideoUrl(videoData.video_path);
      setVideoUrl(url);
      setProgress(100);

      setTimeout(() => {
        setGenerating(false);
        setView("video");
        showToast("Video generated successfully!", "success");
      }, 400);
    } catch (error) {
      setGenerating(false);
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
    setTopic(videoTopic);
    handleGenerateFromTopic(videoTopic);
  };

  const handleGenerateFromTopic = async (selectedTopic: string) => {
    setGenerating(true);
    setProgress(0);
    try {
      const actualDuration = convertSliderToDuration(duration);
      setProgress(20);
      const contentData = await videoAPI.generateContent(selectedTopic, actualDuration, detailLevel);
      setProgress(50);
      const videoData = await videoAPI.generateVideo(contentData.content, contentData.presentation_path);
      setProgress(90);
      const url = videoAPI.getVideoUrl(videoData.video_path);
      setVideoUrl(url);
      setProgress(100);
      setTimeout(() => {
        setGenerating(false);
        setView("video");
        setLiked(false);
      }, 400);
    } catch (error) {
      setGenerating(false);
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

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        open={sidebarOpen}
        videos={sampleVideos}
        onSelectVideo={handleSelectVideo}
      />

      <div className="flex-1 flex flex-col">
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>
            <PanelLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="text-xl font-bold text-foreground">Magic Page</h1>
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
                    <span className="text-primary font-medium">
                      → {convertSliderToDuration(duration)} min video
                    </span>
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
              <div className="flex items-start justify-between mb-2">
                <h2 className="text-xl font-bold text-foreground">{topic}</h2>
                <button onClick={() => setLiked(!liked)}>
                  <Heart className={`w-6 h-6 ${liked ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                </button>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-sm text-foreground">Download</span>
                <span className="inline-block text-xs bg-blue-100 text-blue-600 rounded-full px-2 py-0.5">Pro</span>
                {videoUrl && (
                  <a
                    href={videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto"
                  >
                    <Download className="w-4 h-4 text-foreground cursor-pointer" />
                  </a>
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
