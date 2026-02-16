import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CustomToast } from "@/components/CustomToast";
import { useAuth } from "@/contexts/AuthContext";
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
  Settings, Palette, Shield, User, Image, Mail, Phone,
  CreditCard, HelpCircle, FileText, Info, LogOut, Trash2
} from "lucide-react";
import profilePhoto from "@/assets/profile-photo.svg";
import appLogo from "@/assets/logo.svg";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

const sections = [
  { id: "general", label: "General", icon: Settings },
  { id: "personalization", label: "Personalization", icon: Palette },
  { id: "plans", label: "Plans & Billing", icon: CreditCard },
  { id: "support", label: "Support & Help", icon: HelpCircle },
];

export const SettingsDialog = ({ open, onClose }: SettingsDialogProps) => {
  const navigate = useNavigate();
  const { userProfile, updateProfile } = useAuth();
  const [activeSection, setActiveSection] = useState("general");
  const [confirmAction, setConfirmAction] = useState<"logout" | "delete" | null>(null);
  const [supportDialog, setSupportDialog] = useState<"help" | "licenses" | "privacy" | "about" | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState({ visible: false, message: "", type: "error" as "error" | "success" });

  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  
  // Load initial state from localStorage or userProfile
  const getInitialState = (key: string, defaultValue: any) => {
    const saved = localStorage.getItem(`settings_${key}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return defaultValue;
      }
    }
    return userProfile?.[key] || defaultValue;
  };
  
  const [name, setName] = useState(() => getInitialState('full_name', "User"));
  const [email, setEmail] = useState(() => getInitialState('email', ""));
  const [phone, setPhone] = useState(() => getInitialState('phone_number', ""));
  const [profileImage, setProfileImage] = useState(() => getInitialState('profile_image_url', profilePhoto));
  
  // Save state to localStorage
  const saveToLocalStorage = (key: string, value: any) => {
    try {
      localStorage.setItem(`settings_${key}`, JSON.stringify(value));
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  };
  
  // Update state and save to localStorage
  const updateName = (value: string) => {
    setName(value);
    saveToLocalStorage('full_name', value);
  };
  
  const updateProfileImage = (value: string) => {
    setProfileImage(value);
    saveToLocalStorage('profile_image_url', value);
  };

  // Sync state with userProfile only when dialog opens
  useEffect(() => {
    if (open && userProfile) {
      setName(userProfile.full_name || "User");
      setEmail(userProfile.email || "");
      setPhone(userProfile.phone_number || "");
      setProfileImage(userProfile.profile_image_url || profilePhoto);
      // Clear localStorage when dialog opens to ensure fresh data
      localStorage.removeItem('settings_full_name');
      localStorage.removeItem('settings_profile_image_url');
    }
  }, [open, userProfile?.id]);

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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save name updates
      const updates = {
        full_name: name
      };
      
      const result = await updateProfile(updates);
      if (result.error) {
        showToast(result.error.message || "Failed to save name", "error");
      } else {
        showToast("Name updated successfully!", "success");
        setSaved(true);
        // Clear localStorage on successful save
        localStorage.removeItem('settings_full_name');
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error: any) {
      showToast(error.message || "Failed to save name", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle image upload to database
  const handleImageUpload = async () => {
    if (!profileImage || profileImage === profilePhoto) {
      showToast("Please select an image first", "error");
      return;
    }
    
    setIsImageLoading(true);
    try {
      const updates = {
        profile_image_url: profileImage
      };
      
      const result = await updateProfile(updates);
      if (result.error) {
        showToast(result.error.message || "Failed to save image", "error");
      } else {
        showToast("Profile image updated successfully!", "success");
        // Clear localStorage on successful save
        localStorage.removeItem('settings_profile_image_url');
      }
    } catch (error: any) {
      showToast(error.message || "Failed to save image", "error");
    } finally {
      setIsImageLoading(false);
    }
  };

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'error' }), 3000);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
      if (!validTypes.includes(file.type)) {
        showToast('Please select a PNG, JPG, or JPEG image file.');
        return;
      }
      
      // Validate file size (200KB to 800KB)
      const minSize = 200 * 1024; // 200KB
      const maxSize = 800 * 1024; // 800KB
      if (file.size < minSize) {
        showToast('Image size must be at least 200KB.');
        return;
      }
      if (file.size > maxSize) {
        showToast('Image size must be less than 800KB.');
        return;
      }
      
      // Show loading indicator immediately
      setIsImageLoading(true);
      
      // If validation passes, read and set the image
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          updateProfileImage(event.target.result as string);
          // Don't set isImageLoading to false here - let the image's onLoad handle it
        }
      };
      reader.onerror = () => {
        setIsImageLoading(false);
        showToast('Failed to load image');
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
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
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3 px-3">Settings</p>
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
                    <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                      <img 
                        src={profileImage} 
                        alt="Profile" 
                        className="w-14 h-14 rounded-full" 
                        onLoad={() => setIsImageLoading(false)}
                        onError={() => setIsImageLoading(false)}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{name}</p>
                      <p className="text-sm text-muted-foreground">{email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isImageLoading && (
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                      )}
                      <button 
                        onClick={triggerFileSelect}
                        className="text-xs text-primary hover:underline cursor-pointer"
                      >
                        Change Image
                      </button>
                      {profileImage !== (userProfile?.profile_image_url || profilePhoto) && (
                        <button
                          onClick={handleImageUpload}
                          disabled={isImageLoading}
                          className="text-xs text-green-600 hover:underline cursor-pointer disabled:opacity-50"
                        >
                          Save Image
                        </button>
                      )}
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                      className="hidden"
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-muted-foreground text-xs mb-1.5 block">Display Name</Label>
                      <Input value={name} onChange={(e) => updateName(e.target.value)} />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs mb-1.5 block">Email Address</Label>
                      <Input value={email} disabled className="bg-muted/50 text-muted-foreground cursor-not-allowed" type="email" />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs mb-1.5 block">Phone Number</Label>
                      <Input value={phone} disabled className="bg-muted/50 text-muted-foreground cursor-not-allowed" type="tel" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-xs text-muted-foreground">Version 0.0.4</p>
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-6 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-100 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSaving ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Saving...
                        </>
                      ) : saved ? (
                        "Saved ✓"
                      ) : (
                        "Save"
                      )}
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
                        <span className="text-sm text-muted-foreground">Black</span>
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
                      { icon: HelpCircle, label: "Help Center", desc: "Browse FAQs and guides", action: () => setSupportDialog("help") },
                      { icon: FileText, label: "Licenses", desc: "View open source licenses", action: () => setSupportDialog("licenses") },
                      { icon: Shield, label: "Privacy Policy", desc: "Read our privacy terms", action: () => window.open("https://sites.google.com/view/aduraai-privacypolicy/home", "_blank") },
                      { icon: Info, label: "About", desc: "Version 0.0.4", action: () => setSupportDialog("about") },
                    ].map((item) => (
                      <div 
                        key={item.label} 
                        onClick={item.action}
                        className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                      >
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
                      onClick={() => setConfirmAction("delete")}
                      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Account
                    </button>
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

      {/* Help Center Dialog */}
      <Dialog open={supportDialog === "help"} onOpenChange={() => setSupportDialog(null)}>
        <DialogContent className="max-w-2xl max-h-[70vh] overflow-y-auto">
          <DialogTitle>Help Center</DialogTitle>
          <DialogDescription>Frequently Asked Questions - Click questions to expand answers</DialogDescription>
          <div className="space-y-4 py-4">
            {/* Getting Started Section */}
            <div className="border border-border rounded-lg">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setOpenFaq(openFaq === "getting-started" ? null : "getting-started")}
              >
                <h3 className="font-semibold text-foreground">Getting Started</h3>
                {openFaq === "getting-started" ? 
                  <ChevronDown className="w-5 h-5 text-muted-foreground" /> : 
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                }
              </div>
              {openFaq === "getting-started" && (
                <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                  <div>
                    <h4 className="font-medium text-foreground">How do I create my first video?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Enter your video topic in the generation field, select your preferred duration and detail level, then click generate. Your video will appear in your history once processing is complete.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">What video options are available?</h4>
                    <p className="text-sm text-muted-foreground mt-1">You can choose from 3 detail levels (Basic, Medium, Detailed) and customize duration from 30 seconds to 3 minutes. Different combinations unlock various content depth and quality features.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">How do I manage my video history?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Access your video history through the sidebar menu. Right-click any video to rename, share, add to favorites, or delete. Videos are automatically saved to your account.</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Video Generation Section */}
            <div className="border border-border rounded-lg">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setOpenFaq(openFaq === "video-generation" ? null : "video-generation")}
              >
                <h3 className="font-semibold text-foreground">Video Generation</h3>
                {openFaq === "video-generation" ? 
                  <ChevronDown className="w-5 h-5 text-muted-foreground" /> : 
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                }
              </div>
              {openFaq === "video-generation" && (
                <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                  <div>
                    <h4 className="font-medium text-foreground">Why is my video taking long to generate?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Complex topics, detailed content options, and higher quality settings require more processing time. Wait times typically range from 30 seconds to 2 minutes. Please be patient.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">What if my video doesn't load properly?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Try refreshing the page or downloading the video directly. If issues persist, you can regenerate the video or contact support with your video ID for assistance.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Can I edit generated videos?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Currently, basic editing features are available through the context menu (rename, share, favorite). Advanced editing tools are planned for future updates.</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Account & Billing Section */}
            <div className="border border-border rounded-lg">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setOpenFaq(openFaq === "account-billing" ? null : "account-billing")}
              >
                <h3 className="font-semibold text-foreground">Account & Billing</h3>
                {openFaq === "account-billing" ? 
                  <ChevronDown className="w-5 h-5 text-muted-foreground" /> : 
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                }
              </div>
              {openFaq === "account-billing" && (
                <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                  <div>
                    <h4 className="font-medium text-foreground">What are the different plan options?</h4>
                    <p className="text-sm text-muted-foreground mt-1">We offer three plans: Canal (Free) with 5 videos/month, River (₹499/month or ₹4999/year) with 50 videos, and Ocean (Business plan) with premium features for enterprise use.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">How do I upgrade my plan?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Visit the Plans page from your dashboard or settings to view available options and upgrade. Your current videos and history will be preserved during the upgrade process.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">What happens if I exceed my monthly limit?</h4>
                    <p className="text-sm text-muted-foreground mt-1">Free plan users will need to upgrade to generate additional videos. Paid plans offer higher limits or unlimited generation based on your subscription tier.</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Technical Support Section */}
            <div className="border border-border rounded-lg">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setOpenFaq(openFaq === "technical-support" ? null : "technical-support")}
              >
                <h3 className="font-semibold text-foreground">Technical Support</h3>
                {openFaq === "technical-support" ? 
                  <ChevronDown className="w-5 h-5 text-muted-foreground" /> : 
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                }
              </div>
              {openFaq === "technical-support" && (
                <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                  <div>
                    <h4 className="font-medium text-foreground">Browser Compatibility</h4>
                    <p className="text-sm text-muted-foreground mt-1">Our platform works best with modern browsers like Chrome, Firefox, Safari, and Edge. Ensure JavaScript is enabled for optimal performance.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Download Issues</h4>
                    <p className="text-sm text-muted-foreground mt-1">If downloads fail, check your internet connection and try again. Videos are also accessible through your history. Contact support if problems continue.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Contact Support</h4>
                    <p className="text-sm text-muted-foreground mt-1">For additional help, email us at <span className="text-primary">abhisheknagar679@gmail.com</span> with your account details and a description of your issue.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Licenses Dialog */}
      <Dialog open={supportDialog === "licenses"} onOpenChange={() => setSupportDialog(null)}>
        <DialogContent className="max-w-2xl max-h-[70vh] overflow-y-auto">
          <DialogTitle>Open Source Licenses</DialogTitle>
          <DialogDescription>Libraries and tools used in this application</DialogDescription>
          <div className="space-y-4 py-4">
            <div>
              <h3 className="font-medium text-foreground">React</h3>
              <p className="text-sm text-muted-foreground">MIT License</p>
              <p className="text-xs text-muted-foreground mt-1">Copyright (c) 2013-present, Facebook, Inc.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">TypeScript</h3>
              <p className="text-sm text-muted-foreground">Apache License 2.0</p>
              <p className="text-xs text-muted-foreground mt-1">Copyright (c) 2012-2023 Microsoft Corporation</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">Framer Motion</h3>
              <p className="text-sm text-muted-foreground">MIT License</p>
              <p className="text-xs text-muted-foreground mt-1">Copyright (c) 2018 Framer B.V.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">Lucide Icons</h3>
              <p className="text-sm text-muted-foreground">ISC License</p>
              <p className="text-xs text-muted-foreground mt-1">Copyright (c) 2020, Lucide Contributors</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground">Tailwind CSS</h3>
              <p className="text-sm text-muted-foreground">MIT License</p>
              <p className="text-xs text-muted-foreground mt-1">Copyright (c) 2023 Tailwind Labs Inc.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>


      {/* About Dialog */}
      <Dialog open={supportDialog === "about"} onOpenChange={() => setSupportDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogTitle>About Adura AI</DialogTitle>
          <DialogDescription>Version 0.0.4</DialogDescription>
          <div className="space-y-4 py-4">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden">
                <img src={appLogo} alt="Adura AI Logo" className="w-full h-full object-contain" />
              </div>
              <h3 className="font-medium text-foreground">Video Engine</h3>
              <p className="text-sm text-muted-foreground mt-2">Transform your ideas into stunning videos with AI-powered generation</p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version:</span>
                <span className="font-medium">0.0.4</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Environment:</span>
                <span className="font-medium">Production</span>
              </div>
            </div>
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground text-center">© 2026 Adura AI. All rights reserved.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <CustomToast 
        message={toast.message} 
        visible={toast.visible} 
        onClose={() => setToast({ visible: false, message: '', type: 'error' })}
        type={toast.type}
      />
    </>
  );
};
