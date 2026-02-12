import { useState } from "react";
import { ArrowRight } from "lucide-react";
import googleLogo from "@/assets/google-logo.svg";
import appleLogo from "@/assets/apple-logo.svg";
import microsoftLogo from "@/assets/microsoft-logo.svg";

export const SignUpForm = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="w-full max-w-[400px]">
      <h3 className="text-lg font-semibold text-foreground underline underline-offset-4 text-center mb-6">
        Sign Up
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="First Name"
            value={formData.firstName}
            onChange={(e) => handleChange("firstName", e.target.value)}
            className="flex-1 rounded-full border border-border bg-transparent px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            type="text"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={(e) => handleChange("lastName", e.target.value)}
            className="flex-1 rounded-full border border-border bg-transparent px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <input
          type="email"
          placeholder="Mail ID"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          className="w-full rounded-full border border-border bg-transparent px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
        />

        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={(e) => handleChange("password", e.target.value)}
          className="w-full rounded-full border border-border bg-transparent px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
        />

        <div className="flex gap-3">
          <div className="flex items-center gap-1 rounded-full border border-border px-4 py-3 text-sm">
            <span>🇮🇳</span>
            <span className="text-muted-foreground">▾</span>
          </div>
          <input
            type="tel"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            className="flex-1 rounded-full border border-border bg-transparent px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-base font-semibold hover:opacity-90 transition-opacity mt-6"
        >
          Get Started
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>

      <p className="text-sm text-muted-foreground text-center mt-4">
        Already have an account?
      </p>

      <button className="w-full flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-3.5 text-base font-semibold hover:opacity-90 transition-opacity mt-3">
        Log In
        <ArrowRight className="w-5 h-5" />
      </button>

      <p className="text-sm text-muted-foreground text-center mt-4">Or</p>

      <div className="flex items-center justify-center gap-4 mt-3">
        <button className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity">
          <img src={appleLogo} alt="Apple" className="w-5 h-5" />
        </button>
        <button className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity">
          <img src={googleLogo} alt="Google" className="w-5 h-5" />
        </button>
        <button className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity">
          <img src={microsoftLogo} alt="Microsoft" className="w-5 h-5" />
        </button>
      </div>

      <p className="text-xs text-muted-foreground text-center mt-6">
        By Proceeding, you accept our{" "}
        <a href="#" className="font-bold text-foreground underline">Terms of Use</a>{" "}
        and{" "}
        <a href="#" className="font-bold text-foreground underline">Privacy Policy</a>
      </p>
    </div>
  );
};
