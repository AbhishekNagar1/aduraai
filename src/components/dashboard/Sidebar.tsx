import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import profilePhoto from "@/assets/profile-photo.svg";
import { ProfilePopup } from "./ProfilePopup";

interface SidebarProps {
  open: boolean;
  videos: string[];
  onSelectVideo: (topic: string) => void;
}

export const DashboardSidebar = ({ open, videos, onSelectVideo }: SidebarProps) => {
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const filtered = useMemo(
    () => videos.filter((v) => v.toLowerCase().includes(search.toLowerCase())),
    [videos, search]
  );

  return (
    <>
      <div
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

          <p className="text-xs text-muted-foreground mb-3">Videos</p>
          <ul className="space-y-2">
            {filtered.map((v) => (
              <li
                key={v}
                onClick={() => onSelectVideo(v)}
                className="text-sm text-foreground cursor-pointer hover:text-primary transition-colors truncate"
              >
                {v}
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="text-xs text-muted-foreground">No results</li>
            )}
          </ul>
        </div>

        <div
          className="mt-auto p-4 flex items-center gap-3 cursor-pointer hover:bg-muted transition-colors"
          onClick={() => setProfileOpen(true)}
        >
          <img src={profilePhoto} alt="Profile" className="w-10 h-10 rounded-full" />
          <div>
            <p className="text-sm font-medium text-foreground">Abhishek Nagar</p>
            <p className="text-xs text-muted-foreground">India</p>
          </div>
        </div>
      </div>

      <ProfilePopup open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
};
