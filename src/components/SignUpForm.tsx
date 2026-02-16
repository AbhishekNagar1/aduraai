import { useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PhoneInput, { CountryData } from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import "./PhoneInput.css";
import { useAuth } from "@/contexts/AuthContext";
import { CustomToast } from "@/components/CustomToast";
import { supabase } from "@/lib/supabase";
import googleLogo from "@/assets/google-logo.svg";
import appleLogo from "@/assets/apple-logo.svg";
import microsoftLogo from "@/assets/microsoft-logo.svg";

type FormView = "signup" | "login" | "forgot";

export const SignUpForm = () => {
  const [view, setView] = useState<FormView>("signup");
  const navigate = useNavigate();
  const { signUp, signIn, resetPassword, signInWithGoogle, signInWithApple, signInWithMicrosoft } = useAuth();
  const [toast, setToast] = useState({ visible: false, message: "", type: "error" as "error" | "success" });
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | 'microsoft' | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    countryCode: "in",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'error' }), 3000);
  };

  const handleSocialLogin = async (provider: 'google' | 'apple' | 'microsoft') => {
    // Disable Apple and Microsoft for now
    if (provider === 'apple' || provider === 'microsoft') {
      showToast("Product not available in your country", "error");
      return;
    }
    
    setSocialLoading(provider);
    try {
      let result;
      // Only Google is enabled for now
      result = await signInWithGoogle();
      
      if (result?.error) {
        showToast(result.error.message || `${provider.charAt(0).toUpperCase() + provider.slice(1)} login failed`, "error");
      }
      // Success case is handled by auth state changes
    } catch (error: any) {
      showToast(error.message || "Authentication failed", "error");
    } finally {
      setSocialLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (view === "signup") {
        const result = await signUp(formData.email, formData.password, {
          full_name: `${formData.firstName} ${formData.lastName}`.trim(),
          phone_number: formData.phone,
          country_code: formData.countryCode || "in"
        });
        
        if (result.error) {
          showToast(result.error.message || "Signup failed", "error");
        } else {
          showToast("Account created successfully! Welcome to Adura AI", "success");
          navigate("/plans");
        }
      } else if (view === "login") {
        const result = await signIn(formData.email, formData.password);
        
        if (result.error) {
          showToast(result.error.message || "Login failed", "error");
        } else {
          showToast("Welcome back!", "success");
          navigate("/dashboard");
        }
      } else if (view === "forgot") {
        // Handle password reset with toast
        try {
          // First check if user exists
          const { data: users } = await supabase
            .from('user_profiles')
            .select('email')
            .eq('email', formData.email)
            .single();

          if (!users) {
            showToast('No account exists with this email. Please create a new account.', 'error');
            return;
          }

          const result = await supabase.auth.resetPasswordForEmail(formData.email, {
            redirectTo: `${window.location.origin}/update-password`
          });

          if (result.error) throw result.error;
          
          showToast('Password reset email sent successfully!', 'success');
        } catch (error: any) {
          showToast(error.message || "Password reset failed", "error");
        }
      }
    } catch (error: any) {
      showToast(error.message || "An unexpected error occurred", "error");
    } finally {
      setLoading(false);
    }
  };



  const inputClass =
    "w-full rounded-full border border-border bg-transparent px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="w-full max-w-[400px]">
      <h3 className="text-lg font-semibold text-foreground underline underline-offset-4 text-center mb-6">
        {view === "signup" ? "Sign Up" : view === "login" ? "Log In" : "Forget Password"}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {view === "signup" && (
          <>
            <div className="flex gap-3">
              <input type="text" placeholder="First Name" value={formData.firstName} onChange={(e) => handleChange("firstName", e.target.value)} className={`flex-1 ${inputClass}`} />
              <input type="text" placeholder="Last Name" value={formData.lastName} onChange={(e) => handleChange("lastName", e.target.value)} className={`flex-1 ${inputClass}`} />
            </div>
            <input type="email" placeholder="Mail ID" value={formData.email} onChange={(e) => handleChange("email", e.target.value)} className={inputClass} />
            <input type="password" placeholder="Password" value={formData.password} onChange={(e) => handleChange("password", e.target.value)} className={inputClass} />
            <PhoneInput
              country={"in"}
              value={formData.phone}
              onChange={(phone, countryData) => {
                handleChange("phone", `+${phone}`);
                // Store country code separately if needed
                if (countryData && typeof countryData === 'object' && 'countryCode' in countryData) {
                  handleChange("countryCode", (countryData as CountryData).countryCode);
                }
              }}
              placeholder="Phone Number"
              enableSearch={true}
              disableSearchIcon={false}
            />
          </>
        )}

        {view === "login" && (
          <>
            <p className="text-sm text-foreground flex items-center gap-1"><span className="text-muted-foreground">▾</span> Via Mail ID</p>
            <input type="email" placeholder="Mail ID" value={formData.email} onChange={(e) => handleChange("email", e.target.value)} className={inputClass} />
            <input type="password" placeholder="Password" value={formData.password} onChange={(e) => handleChange("password", e.target.value)} className={inputClass} />
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">▾</span>
              <span className="text-sm text-foreground">Log In Via Phone Number</span>
            </div>
            <button type="button" onClick={() => setView("forgot")} className="text-sm font-semibold text-foreground underline underline-offset-4">Forget Password</button>
          </>
        )}

        {view === "forgot" && (
          <>
            <p className="text-sm text-foreground flex items-center gap-1"><span className="text-muted-foreground">▾</span> Via Mail ID</p>
            <input type="email" placeholder="Mail ID" value={formData.email} onChange={(e) => handleChange("email", e.target.value)} className={inputClass} />
            <div className="flex items-center gap-1">
              <span className="text-muted-foreground">▾</span>
              <span className="text-sm text-foreground">Log In Via Phone Number</span>
            </div>
          </>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-base font-semibold hover:opacity-90 transition-opacity mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              {view === "forgot" ? "Send Link" : "Get Started"}
              {view === "forgot" ? <ExternalLink className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            </>
          )}
        </button>
      </form>

      {view === "signup" && (
        <>
          <p className="text-sm text-muted-foreground text-center mt-4">Already have an account?</p>
          <button onClick={() => setView("login")} className="w-full flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-base font-semibold hover:opacity-90 transition-opacity mt-3">
            Log In <ArrowRight className="w-5 h-5" />
          </button>
        </>
      )}

      {view === "login" && (
        <>
          <p className="text-sm text-muted-foreground text-center mt-4">Not have an account?</p>
          <button onClick={() => setView("signup")} className="w-full flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-base font-semibold hover:opacity-90 transition-opacity mt-3">
            Sign Up <ArrowRight className="w-5 h-5" />
          </button>
        </>
      )}

      {(view === "signup" || view === "login") && (
        <>
          <p className="text-sm text-muted-foreground text-center mt-4">Or</p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <button 
              onClick={() => handleSocialLogin('apple')}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-not-allowed"
              title="Apple sign-in not available"
            >
              <img src={appleLogo} alt="Apple" className="w-5 h-5" />
            </button>
            <button 
              onClick={() => handleSocialLogin('google')}
              disabled={socialLoading === 'google'}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {socialLoading === 'google' ? (
                <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <img src={googleLogo} alt="Google" className="w-5 h-5" />
              )}
            </button>
            <button 
              onClick={() => handleSocialLogin('microsoft')}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-not-allowed"
              title="Microsoft sign-in not available"
            >
              <img src={microsoftLogo} alt="Microsoft" className="w-5 h-5" />
            </button>
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground text-center mt-6">
        By Proceeding, you accept our{" "}
        <a 
          href="https://sites.google.com/view/aduraai-termsandconditions/home" 
          target="_blank" 
          rel="noopener noreferrer"
          className="font-bold text-foreground underline cursor-pointer"
        >
          Terms of Use
        </a>{" "}
        and{" "}
        <a 
          href="https://sites.google.com/view/aduraai-privacypolicy/home" 
          target="_blank" 
          rel="noopener noreferrer"
          className="font-bold text-foreground underline cursor-pointer"
        >
          Privacy Policy
        </a>
      </p>
      
      <CustomToast 
        message={toast.message} 
        visible={toast.visible} 
        onClose={() => setToast({ visible: false, message: '', type: 'error' })}
        type={toast.type}
      />
    </div>
  );
};
