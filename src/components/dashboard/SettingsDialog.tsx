import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Settings, Bell, Palette, Shield, User, Image, Mail, Phone,
  CreditCard, HelpCircle, FileText, Info, LogOut, Trash2, X
} from "lucide-react";
import profilePhoto from "@/assets/profile-photo.svg";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

const sections = [
  { id: "general", label: "General", icon: Settings },
  { id: "account", label: "Account", icon: User },
  { id: "personalization", label: "Personalization", icon: Palette },
  { id: "plans", label: "Plans & Billing", icon: CreditCard },
  { id: "support", label: "Support & Help", icon: HelpCircle },
];

export const SettingsDialog = ({ open, onClose }: SettingsDialogProps) => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("general");
  const [confirmAction, setConfirmAction] = useState<"logout" | "delete" | null>(null);

  const [name, setName] = useState("Abhishek Nagar");
  const [email, setEmail] = useState("abhishek@email.com");
  const [phone, setPhone] = useState("+91 9876543210");

  const handleLogout = () => {
    setConfirmAction(null);
    onClose();
    navigate("/");
  };

  const handleDelete = () => {
    setConfirmAction(null);
    onClose();
    navigate("/");
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="max-w-[750px] h-[520px] p-0 gap-0 overflow-hidden">
          <DialogTitle className="sr-only">Settings</DialogTitle>
          <DialogDescription className="sr-only">Manage your account settings</DialogDescription>
          <div className="flex h-full">
            {/* Sidebar */}
            <div className="w-[200px] border-r border-border p-4 flex flex-col gap-1 bg-muted/30">
              <div className="flex items-center justify-between mb-4">
                <button onClick={onClose}>
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                    activeSection === s.id
                      ? "bg-muted text-foreground font-medium"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <s.icon className="w-4 h-4" />
                  {s.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 p-6 overflow-y-auto">
              {activeSection === "general" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-foreground">General</h2>
                  <div className="flex items-center gap-4 p-4 rounded-xl border border-border">
                    <img src={profilePhoto} alt="Profile" className="w-14 h-14 rounded-full" />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{name}</p>
                      <p className="text-sm text-muted-foreground">{email}</p>
                    </div>
                    <button className="text-xs text-primary hover:underline">Change Image</button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-muted-foreground text-xs mb-1.5 block">Display Name</Label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs mb-1.5 block">Email Address</Label>
                      <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs mb-1.5 block">Phone Number</Label>
                      <Input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" />
                    </div>
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground">Version 1.0.0</p>
                  </div>
                </div>
              )}

              {activeSection === "account" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-foreground">Account</h2>
                  <div className="space-y-3">
                    {[
                      { icon: Image, label: "Change Profile Image", desc: "Upload a new photo" },
                      { icon: User, label: "Change Name", desc: "Update your display name" },
                      { icon: Phone, label: "Phone Number", desc: "Manage your phone" },
                      { icon: Mail, label: "Email Address", desc: "Change your email" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                        <item.icon className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border pt-4 space-y-2">
                    <button
                      onClick={() => setConfirmAction("logout")}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-muted-foreground" />
                      Log Out
                    </button>
                    <button
                      onClick={() => setConfirmAction("delete")}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Account
                    </button>
                  </div>
                </div>
              )}

              {activeSection === "personalization" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-foreground">Personalization</h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                      <span className="text-sm text-foreground">Appearance</span>
                      <span className="text-sm text-muted-foreground">System</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                      <span className="text-sm text-foreground">Accent Color</span>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary" />
                        <span className="text-sm text-muted-foreground">Blue</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl border border-border">
                      <span className="text-sm text-foreground">Language</span>
                      <span className="text-sm text-muted-foreground">English</span>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "plans" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-foreground">Plans & Billing</h2>
                  <div className="p-4 rounded-xl border border-border">
                    <p className="text-sm font-medium text-foreground">Current Plan: <span className="text-primary">Canal (Free)</span></p>
                    <p className="text-xs text-muted-foreground mt-1">Basic features included</p>
                    <button
                      onClick={() => { onClose(); navigate("/plans"); }}
                      className="mt-3 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm hover:opacity-90 transition-opacity"
                    >
                      Upgrade Plan
                    </button>
                  </div>
                </div>
              )}

              {activeSection === "support" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-semibold text-foreground">Support & Help</h2>
                  <div className="space-y-3">
                    {[
                      { icon: HelpCircle, label: "Help Center", desc: "Browse FAQs and guides" },
                      { icon: FileText, label: "Licenses", desc: "View open source licenses" },
                      { icon: Shield, label: "Privacy Policy", desc: "Read our privacy terms" },
                      { icon: Info, label: "About", desc: "Version 1.0.0" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                        <item.icon className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialogs */}
      <AlertDialog open={confirmAction === "logout"} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log Out</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to log out? You'll need to sign in again.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>Log Out</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmAction === "delete"} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account</AlertDialogTitle>
            <AlertDialogDescription>This action is permanent and cannot be undone. All your data will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
