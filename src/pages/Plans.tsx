import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const plans = [
  {
    name: "Canal",
    features: [
      "5 videos per month",
      "720p download",
      "Basic images",
      "English Support",
    ],
    prices: { free: "Free" },
  },
  {
    name: "River",
    featured: true,
    features: [
      "30 videos per month",
      "Up to 4k export",
      "Animated illustrations in presentation",
      "Live AI teachers",
      "Live interaction and doubt solving in class",
      "Advanced AI sync",
      "Multi language support",
      "Wide variety of teachers selection",
      "Live doubt support",
      "Custom guidance group",
      "PPT styles selection as per user",
    ],
    prices: { month: "₹499/month", year: "₹4,999/year" },
  },
  {
    name: "Ocean",
    features: [
      "For enterprises",
      "Colleges",
      "Universities",
      "Schools",
      "Coachings",
      "For training employees etc.",
    ],
    contact: "Contact Now",
  },
];

const Plans = () => {
  const [selectedPlan, setSelectedPlan] = useState("Canal"); // Default to Canal
  const [billing, setBilling] = useState<"month" | "year">("year");
  const [countryRestricted, setCountryRestricted] = useState(true); // Set to true when accessed from auth
  const navigate = useNavigate();
  const { toast } = useToast();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-12 relative">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 right-6 p-2 rounded-full hover:bg-muted transition-colors"
        aria-label="Close"
      >
        <X className="w-5 h-5 text-muted-foreground" />
      </button>

      <h1 className="text-5xl font-bold text-foreground mb-8">Plans</h1>

      {/* Plan selector tabs */}
      <div className="flex gap-4 mb-10">
        {plans.map((plan) => (
          <button
            key={plan.name}
            onClick={() => {
              setSelectedPlan(plan.name);
            }}
            className={`px-8 py-3 rounded-full border text-base font-medium transition-all ${
              selectedPlan === plan.name
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border text-muted-foreground hover:border-foreground"
            }`}
          >
            {plan.name}
          </button>
        ))}
      </div>

      {/* Plan cards */}
      <div className="flex gap-6 mb-10 flex-wrap justify-center">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative w-[320px] rounded-3xl border p-6 transition-all ${
              selectedPlan === plan.name
                ? "border-2 border-blue-500 shadow-lg scale-105 bg-background"
                : "border-border bg-background"
            }`}
          >
            {plan.featured && selectedPlan === plan.name && (
              <span className="absolute top-4 right-4 text-2xl">⭐</span>
            )}
            <h3 className="text-xl font-bold text-foreground mb-4">{plan.name}</h3>
            <ul className="space-y-2 mb-6 max-h-48 overflow-y-auto pr-2">
              {plan.features.map((f, i) => (
                <li key={i} className="text-sm text-foreground">{f}</li>
              ))}
            </ul>
            {(plan.prices || plan.contact) && (
              <div className="space-y-3">
                {plan.prices?.free ? (
                  // Free plan - show free tag only when Canal is selected
                  selectedPlan === "Canal" && (
                    <div className="flex items-center">
                      <span className="text-sm font-medium border border-border rounded-full px-4 py-1.5 bg-green-50 text-green-700">
                        {plan.prices.free}
                      </span>
                    </div>
                  )
                ) : plan.contact ? (
                  // Contact plan - show contact badge when Ocean is selected
                  selectedPlan === "Ocean" && (
                    <div className="flex items-center">
                      <span className="text-sm font-medium border border-border rounded-full px-4 py-1.5 bg-purple-50 text-purple-700">
                        {plan.contact}
                      </span>
                    </div>
                  )
                ) : (
                  // Paid plan - selectable options
                  selectedPlan === plan.name && plan.prices && (
                    <>
                      <label className="flex items-center gap-3 cursor-pointer" onClick={() => setBilling("month")}>
                        <span className={`w-5 h-5 rounded-full border-2 ${billing === "month" ? "bg-foreground border-foreground" : "border-muted-foreground"}`} />
                        <span className="text-sm font-medium border border-border rounded-full px-4 py-1.5">
                          {plan.prices.month}
                        </span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer" onClick={() => setBilling("year")}>
                        <span className={`w-5 h-5 rounded-full border-2 ${billing === "year" ? "bg-foreground border-foreground" : "border-muted-foreground"}`} />
                        <span className="text-sm font-medium border border-border rounded-full px-4 py-1.5">
                          {plan.prices.year}
                        </span>
                      </label>
                    </>
                  )
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={() => {
          if (selectedPlan === "Ocean") {
            // Open email client for Ocean plan with professional business template
            const subject = "Sales Inquiry: Ocean Plan Subscription";
            const body = `Dear Sales Team,

I hope this email finds you well.

I am writing to inquire about the Ocean plan subscription for your video generation service. After reviewing your pricing options, I believe the Ocean plan would be the most suitable for my requirements.

Could you please provide me with the following information:

1. Detailed pricing structure and available billing cycles
2. Complete feature specifications and capabilities
3. Implementation timeline and setup process
4. Support and service level agreements
5. Any available discounts or promotional offers

I would appreciate it if you could also include any relevant case studies or client testimonials that demonstrate the effectiveness of your service.

Please let me know the next steps in the subscription process and what documentation might be required from my side.

Thank you for your time and consideration. I look forward to your prompt response.

Best regards,
[Your Name]
[Your Company/Organization]
[Contact Information]`;
            window.location.href = `mailto:abhisheknagar679@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            return;
          }
          
          if (countryRestricted && selectedPlan === "River") {
            // Show product not available toast for River
            toast({
              title: "Product Not Available",
              description: "The River plan is not available in your country.",
              variant: "destructive",
            });
            return;
          }
          
          navigate("/dashboard");
        }}
        className="flex items-center gap-3 px-12 py-4 rounded-full bg-primary text-primary-foreground text-lg font-semibold hover:opacity-90 transition-opacity"
      >
        {selectedPlan === "Ocean" ? "Contact Us" : selectedPlan === "Canal" ? "Get Started" : "Checkout"} <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Plans;
