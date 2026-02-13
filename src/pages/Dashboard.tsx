import { useState, useCallback } from "react";
import { Play, Heart, Download, PanelLeft } from "lucide-react";
import { GeneratingOverlay } from "@/components/GeneratingOverlay";
import { CustomToast } from "@/components/CustomToast";
import { DashboardSidebar } from "@/components/dashboard/Sidebar";
import { GradientInput } from "@/components/dashboard/GradientInput";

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
  const [duration, setDuration] = useState(2.36);
  const [detailLevel, setDetailLevel] = useState<"Basic" | "Medium" | "High">("Basic");
  const [view, setView] = useState<DashboardView>("form");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [liked, setLiked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const showError = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 4000);
  }, []);

  const handleGenerate = () => {
    if (!topic.trim()) {
      showError("Please enter a topic to generate a video.");
      return;
    }
    setGenerating(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setGenerating(false);
          if (Math.random() > 0.2) {
            setView("video");
          } else {
            showError("Generation failed. Please try again.");
          }
          return 100;
        }
        return p + Math.floor(Math.random() * 8) + 2;
      });
    }, 300);
  };

  const handleGenerateNew = () => {
    setView("form");
    setTopic("");
    setLiked(false);
  };

  const handleSelectVideo = (videoTopic: string) => {
    setTopic(videoTopic);
    setView("video");
    setLiked(false);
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

      {/* Main content */}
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
                    min={1}
                    max={20}
                    step={0.01}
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
                    {(["Basic", "Medium", "High"] as const).map((level) => (
                      <button
                        key={level}
                        onClick={() => setDetailLevel(level)}
                        className={`flex-1 py-3 rounded-full text-sm font-medium transition-all ${
                          detailLevel === level
                            ? "bg-primary text-primary-foreground"
                            : "border border-border text-foreground hover:bg-muted"
                        }`}
                      >
                        {level}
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
              <div className="rounded-3xl bg-muted aspect-video flex items-center justify-center mb-4">
                <Play className="w-12 h-12 text-muted-foreground" />
              </div>
              <div className="flex items-start justify-between mb-2">
                <h2 className="text-xl font-bold text-foreground">{topic}</h2>
                <button onClick={() => setLiked(!liked)}>
                  <Heart className={`w-6 h-6 ${liked ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                </button>
              </div>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-sm text-foreground">Download</span>
                <span className="inline-block text-xs bg-blue-100 text-blue-600 rounded-full px-2 py-0.5">Pro</span>
                <Download className="w-4 h-4 text-foreground ml-auto cursor-pointer" />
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
      <CustomToast message={toastMsg} visible={toastVisible} onClose={() => setToastVisible(false)} />
    </div>
  );
};

export default Dashboard;
