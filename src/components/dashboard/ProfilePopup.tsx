import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  X, User, Mail, Phone, Image, Palette, CreditCard,
  LogOut, Trash2, HelpCircle, FileText, Info, Settings
} from "lucide-react";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from "@/components/ui/alert-dialog";
import profilePhoto from "@/assets/profile-photo.svg";
import { SettingsDialog } from "./SettingsDialog";
import { useAuth } from "@/contexts/AuthContext";
interface ProfilePopupProps {
  open: boolean;
  onClose: () => void;
}

const quickItems = [
  { icon: Settings, label: "Settings", action: "settings" },
  { icon: CreditCard, label: "Plans & Billing", action: "plans" },
  { icon: LogOut, label: "Log Out", action: "logout" },
];

export const ProfilePopup = ({ open, onClose }: ProfilePopupProps) => {
  const navigate = useNavigate();
  const { user, userProfile, signOut } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleAction = (action?: string) => {
    if (action === "settings") {
      onClose();
      setSettingsOpen(true);
      return;
    }
    if (action === "plans") {
      onClose();
      navigate("/plans");
      return;
    }
    if (action === "logout") {
      setConfirmLogout(true);
      return;
    }
    onClose();
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="fixed left-4 bottom-4 z-50 w-[280px] bg-background rounded-2xl border border-border shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-3 p-4 border-b border-border">
                <img 
                  src={userProfile?.profile_image_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture || profilePhoto} 
                  alt="Profile" 
                  className="w-10 h-10 rounded-full object-cover" 
                  onError={(e) => {
                    e.currentTarget.src = profilePhoto;
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {userProfile?.full_name || "User"}
                  </p>
                </div>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-muted transition-colors">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              <div className="p-2">
                {quickItems.map(item => (
                  <button
                    key={item.label}
                    onClick={() => handleAction(item.action)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      item.action === "logout"
                        ? "text-foreground hover:bg-muted"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <item.icon className="w-4 h-4 text-muted-foreground" />
                    {item.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      
      {/* Logout Confirmation Dialog */}
      <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log Out</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to log out? You'll need to sign in again.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={async () => {
              setConfirmLogout(false);
              onClose();
              await signOut();
              navigate("/");
            }}>Log Out</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
