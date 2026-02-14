import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const plans = [
  {
    name: "Canal",
    features: [
      "Up to 10 slides per video",
      "5 videos/month",
      "2 voice styles",
      "Watermark included",
      "720p export",
      "Basic AI sync",
      "Personal use only",
      "Community support",
    ],
  },
  {
    name: "River",
    featured: true,
    features: [
      "Up to 20 slides per video",
      "10-15 videos/month",
      "3-5 voice styles (regional, male/female)",
      "No watermark",
      "1080p export",
      "Basic AI sync (mouth movement, timing)",
      "Commercial usage rights",
      "Priority email support",
    ],
    prices: { month: "₹499/month", year: "₹4,999/year" },
  },
  {
    name: "Ocean",
    features: [
      "Up to 20 slides per video",
      "10-15 videos/month",
      "3-5 voice styles (regional, male/female)",
      "No watermark",
      "1080p export",
      "Basic AI sync (mouth movement, timing)",
      "Commercial usage rights",
      "Priority email support",
    ],
  },
];

const Plans = () => {
  const [selectedPlan, setSelectedPlan] = useState("River");
  const [billing, setBilling] = useState<"month" | "year">("year");
  const navigate = useNavigate();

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
            onClick={() => setSelectedPlan(plan.name)}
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
            <ul className="space-y-2 mb-6">
              {plan.features.map((f, i) => (
                <li key={i} className="text-sm text-foreground">{f}</li>
              ))}
            </ul>
            {plan.prices && selectedPlan === plan.name && (
              <div className="space-y-3">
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
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-3 px-12 py-4 rounded-full bg-primary text-primary-foreground text-lg font-semibold hover:opacity-90 transition-opacity"
      >
        Checkout <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Plans;
