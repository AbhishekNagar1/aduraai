import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  X, User, Mail, Phone, Image, Palette, CreditCard,
  LogOut, Trash2, HelpCircle, FileText, Info
} from "lucide-react";
import profilePhoto from "@/assets/profile-photo.svg";

interface ProfilePopupProps {
  open: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: Image, label: "Change Profile Image", section: "account" },
  { icon: User, label: "Change Name", section: "account" },
  { icon: Phone, label: "Phone Number", section: "account" },
  { icon: Mail, label: "Email Address", section: "account" },
  { icon: Palette, label: "Personalization", section: "preferences" },
  { icon: CreditCard, label: "Plans & Billing", section: "preferences", action: "plans" },
  { icon: HelpCircle, label: "Support & Help", section: "support" },
  { icon: FileText, label: "Licenses", section: "support" },
  { icon: Info, label: "Version 1.0.0", section: "support" },
  { icon: LogOut, label: "Log Out", section: "danger", action: "logout" },
  { icon: Trash2, label: "Delete Account", section: "danger", destructive: true },
];

export const ProfilePopup = ({ open, onClose }: ProfilePopupProps) => {
  const navigate = useNavigate();

  const handleAction = (item: typeof menuItems[0]) => {
    if (item.action === "logout") {
      navigate("/");
    } else if (item.action === "plans") {
      navigate("/plans");
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="fixed left-4 bottom-4 z-50 w-[320px] bg-background rounded-2xl border border-border shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 p-5 border-b border-border">
              <img src={profilePhoto} alt="Profile" className="w-12 h-12 rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">Abhishek Nagar</p>
                <p className="text-xs text-muted-foreground">abhishek@email.com</p>
              </div>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-muted transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Menu */}
            <div className="p-2 max-h-[400px] overflow-y-auto">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-3 pt-2 pb-1">Account</p>
              {menuItems.filter(i => i.section === "account").map(item => (
                <button
                  key={item.label}
                  onClick={() => handleAction(item)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <item.icon className="w-4 h-4 text-muted-foreground" />
                  {item.label}
                </button>
              ))}

              <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-3 pt-3 pb-1">Preferences</p>
              {menuItems.filter(i => i.section === "preferences").map(item => (
                <button
                  key={item.label}
                  onClick={() => handleAction(item)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <item.icon className="w-4 h-4 text-muted-foreground" />
                  {item.label}
                </button>
              ))}

              <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-3 pt-3 pb-1">Support</p>
              {menuItems.filter(i => i.section === "support").map(item => (
                <button
                  key={item.label}
                  onClick={() => handleAction(item)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <item.icon className="w-4 h-4 text-muted-foreground" />
                  {item.label}
                </button>
              ))}

              <div className="border-t border-border mt-2 pt-2">
                {menuItems.filter(i => i.section === "danger").map(item => (
                  <button
                    key={item.label}
                    onClick={() => handleAction(item)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      item.destructive
                        ? "text-red-500 hover:bg-red-50"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${item.destructive ? "text-red-400" : "text-muted-foreground"}`} />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
