import { useState, useMemo, useRef, useEffect, KeyboardEvent } from "react";
import { Search } from "lucide-react";
import profilePhoto from "@/assets/profile-photo.svg";
import { ProfilePopup } from "./ProfilePopup";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from "@/components/ui/alert-dialog";

interface VideoHistoryItem {
  id: string;
  topic: string;
  videoUrl: string;
  isFavorite: boolean;
  createdAt: string;
}

interface SidebarProps {
  open: boolean;
  videos: VideoHistoryItem[];
  videosLoading?: boolean;
  onSelectVideo: (topic: string) => void;
  onDeleteVideo?: (id: string) => void;
  onRenameVideo?: (id: string, newName: string) => void;
  onToggleFavorite?: (id: string) => void;
  onShareVideo?: (url: string) => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const DashboardSidebar = ({ open, videos, videosLoading, onSelectVideo, onDeleteVideo, onRenameVideo, onToggleFavorite, onShareVideo, showToast }: SidebarProps) => {
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    x: number;
    y: number;
    videoId: string;
  }>({ visible: false, x: 0, y: 0, videoId: "" });
  
  const { user, userProfile } = useAuth();
  
  // State for rename functionality
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameInputRef, setRenameInputRef] = useState<HTMLInputElement | null>(null);
  
  // State for delete confirmation
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    visible: boolean;
    videoId: string;
  }>({ visible: false, videoId: "" });
  
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Don't close if clicking on context menu itself
      const contextMenuElement = document.querySelector('[data-context-menu]');
      if (contextMenuElement && contextMenuElement.contains(event.target as Node)) {
        return;
      }
      
      // Don't close if clicking on the context menu trigger button
      const triggerButton = document.querySelector('[data-context-trigger]');
      if (triggerButton && triggerButton.contains(event.target as Node)) {
        return;
      }
      
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setContextMenu(prev => ({ ...prev, visible: false }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Focus the rename input when entering rename mode
  useEffect(() => {
    if (renamingId && renameInputRef) {
      renameInputRef.focus();
      // Place cursor at the end instead of selecting all
      renameInputRef.setSelectionRange(renameInputRef.value.length, renameInputRef.value.length);
    }
  }, [renamingId, renameInputRef]);

  const filtered = useMemo(
    () => videos.filter((v) => v.topic.toLowerCase().includes(search.toLowerCase())),
    [videos, search]
  );

  // Helper function to find video by ID
  const getVideoById = (id: string) => {
    return videos.find(v => v.id === id);
  };

  // Handler functions for context menu actions
  const handleRenameClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const video = getVideoById(contextMenu.videoId);
    if (video && onRenameVideo) {
      setRenamingId(contextMenu.videoId);
      setRenameValue(video.topic);
    }
    setContextMenu({ visible: false, x: 0, y: 0, videoId: "" });
  };

  const handleRenameSave = () => {
    if (renamingId && renameValue.trim() && onRenameVideo) {
      onRenameVideo(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue("");
  };

  const handleRenameCancel = () => {
    setRenamingId(null);
    setRenameValue("");
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleRenameSave();
    } else if (e.key === 'Escape') {
      handleRenameCancel();
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteConfirmation({ visible: true, videoId: contextMenu.videoId });
    setContextMenu({ visible: false, x: 0, y: 0, videoId: "" });
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirmation.videoId && onDeleteVideo) {
      onDeleteVideo(deleteConfirmation.videoId);
    }
    setDeleteConfirmation({ visible: false, videoId: "" });
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmation({ visible: false, videoId: "" });
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const video = getVideoById(contextMenu.videoId);
    if (onToggleFavorite && video) {
      onToggleFavorite(contextMenu.videoId);
      if (showToast) {
        const action = video.isFavorite ? "removed from" : "added to";
        showToast(`Video ${action} favorites`, "success");
      }
    }
    setContextMenu({ visible: false, x: 0, y: 0, videoId: "" });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event bubbling
    const video = getVideoById(contextMenu.videoId);
    if (video && onShareVideo) {
      onShareVideo(video.videoUrl);
    } else if (video) {
      // Fallback to copying URL to clipboard
      navigator.clipboard.writeText(video.videoUrl).then(() => {
        console.log('Video URL copied to clipboard');
        // Show success feedback
        const originalText = e.currentTarget.textContent;
        e.currentTarget.textContent = 'Copied!';
        setTimeout(() => {
          if (e.currentTarget) {
            e.currentTarget.textContent = originalText;
          }
        }, 1000);
      }).catch(() => {
        console.log('Failed to copy URL to clipboard');
      });
    }
    setContextMenu({ visible: false, x: 0, y: 0, videoId: "" }); // Close context menu after sharing
  };

  return (
    <>
      <div
        ref={sidebarRef}
        className={`${
          open ? "w-[220px]" : "w-0"
        } transition-all duration-300 overflow-hidden border-r border-border flex flex-col`}
      >
        <div className="p-4">
          <div className="flex items-center gap-2 bg-muted rounded-full px-4 py-2.5 mb-6">
            <Search className="w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-full"
            />
          </div>

          <p className="text-xs text-muted-foreground mb-3 flex items-center justify-between">
            Videos
            <button 
              onClick={() => {
                // Navigate to generate video page
                window.location.hash = "/dashboard";
                // Or if using React Router, you could use navigate("/dashboard")
                // For now, we'll just scroll to top and show form view
                const event = new CustomEvent('showGenerateView');
                window.dispatchEvent(event);
              }}
              className="p-1 rounded hover:bg-muted transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-muted-foreground">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
          </p>
          <ul className="space-y-2">
            {videosLoading ? (
              <li className="flex items-center justify-center py-4">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="ml-2 text-sm text-muted-foreground">Loading videos...</span>
              </li>
            ) : (
              <>
                {filtered.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between group"
                  >
                    {renamingId === v.id ? (
                      // Inline editing mode
                      <div className="flex items-center w-full pr-2">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => {
                            setRenameValue(e.target.value);
                          }}
                          onKeyDown={handleRenameKeyDown}
                          ref={(el) => {
                            setRenameInputRef(el);
                            if (el) {
                              setTimeout(() => {
                                el.focus();
                                // Don't select all text, just place cursor at the end
                                el.setSelectionRange(el.value.length, el.value.length);
                              }, 50);
                            }
                          }}
                          className="text-sm text-foreground bg-background rounded px-2 py-1 flex-1 mr-2 focus:outline-none"
                          autoFocus
                          spellCheck={false}
                        />
                        <div className="flex gap-1 flex-shrink-0">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleRenameSave();
                            }}
                            className="text-green-600 hover:bg-green-100 p-1 rounded focus:outline-none focus:ring-2 focus:ring-green-500 w-6 h-6 flex items-center justify-center"
                            title="Save"
                          >
                            ✓
                          </button>
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleRenameCancel();
                            }}
                            className="text-red-600 hover:bg-red-100 p-1 rounded focus:outline-none focus:ring-2 focus:ring-red-500 w-6 h-6 flex items-center justify-center"
                            title="Cancel"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ) : (
                      // Normal display mode
                      <>
                        <span
                          onClick={() => onSelectVideo(v.topic)}
                          className="text-sm text-foreground cursor-pointer hover:text-primary transition-colors truncate flex-1 mr-2"
                        >
                          {v.topic.length > 24 ? v.topic.slice(0, 24) + "..." : v.topic}
                        </span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const rect = e.currentTarget.getBoundingClientRect();
                            setContextMenu({
                              visible: true,
                              x: rect.right + 10,
                              y: rect.bottom + 10,
                              videoId: v.id
                            });
                          }}
                          className="p-1 rounded hover:bg-muted transition-colors"
                          data-context-trigger="true"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-muted-foreground">
                            <circle cx="12" cy="12" r="1" />
                            <circle cx="19" cy="12" r="1" />
                            <circle cx="5" cy="12" r="1" />
                          </svg>
                        </button>
                      </>
                    )}
                  </li>
                ))}
                {filtered.length === 0 && !videosLoading && (
                  <li className="text-xs text-muted-foreground">No videos found</li>
                )}
              </>
            )}
          </ul>
        </div>

        <div
          className="mt-auto p-4 flex items-center gap-3 cursor-pointer hover:bg-muted transition-colors"
          onClick={() => setProfileOpen(true)}
        >
          <img 
            src={userProfile?.profile_image_url || profilePhoto} 
            alt="Profile" 
            className="w-10 h-10 rounded-full object-cover" 
            onError={(e) => {
              e.currentTarget.src = profilePhoto;
            }}
          />
          <div>
            <p className="text-sm font-medium text-foreground">{userProfile?.full_name || user?.email || 'User'}</p>
            <p className="text-xs text-muted-foreground">
              {userProfile?.country_code ? 
                (userProfile.country_code === 'in' ? 'India' : userProfile.country_code.toUpperCase()) : 
                'Unknown Location'}
            </p>
          </div>
        </div>
      </div>

      <ProfilePopup open={profileOpen} onClose={() => setProfileOpen(false)} />
      
      {/* Context Menu */}
      {contextMenu.visible && (
        <div
          className="fixed bg-background border border-border rounded-md shadow-2xl z-50 py-1 w-48"
          style={{ 
            top: `${contextMenu.y}px`, 
            left: `${contextMenu.x}px`,
            minWidth: '180px',
            backgroundColor: 'white'
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          data-context-menu="true"
        >
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleToggleFavorite(e);
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors focus:bg-muted focus:outline-none"
          >
            {getVideoById(contextMenu.videoId)?.isFavorite ? 'Unfavorite' : 'Favorite'}
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleRenameClick(e);
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors focus:bg-muted focus:outline-none"
          >
            Rename
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleShare(e);
            }}
            className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors focus:bg-muted focus:outline-none"
          >
            Share
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleDeleteClick(e);
            }}
            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-destructive/10 transition-colors focus:bg-destructive/10 focus:outline-none"
          >
            Delete
          </button>
        </div>
      )}
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmation.visible} onOpenChange={(open) => {
        if (!open) {
          setDeleteConfirmation({ visible: false, videoId: "" });
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this video? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDeleteConfirm();
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
