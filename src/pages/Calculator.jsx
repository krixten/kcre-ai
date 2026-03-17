import React, { useState } from "react";
import usePageTracking from "@/components/tracking/usePageTracking";
import DemoOverlay from "@/components/calculator/DemoOverlay";
import CurrentPropertySection from "@/components/calculator/CurrentPropertySection";
import TaxConsequenceSection from "@/components/calculator/TaxConsequenceSection";
import TaxBreakdownChart from "@/components/calculator/TaxBreakdownChart";
import ReplacementPropertySection from "@/components/calculator/ReplacementPropertySection";
import ComparisonSection from "@/components/calculator/ComparisonSection";
import PdfSummarySection from "@/components/calculator/PdfSummarySection";
import useTaxCalculations, { calcReplacementMetrics } from "@/components/calculator/useTaxCalculations";

const DEFAULT_INPUTS = {
  estimatedMarketValue: 4000000,
  outstandingLoanBalance: 500000,
  sellingCostPct: 0.06,
  originalPurchasePrice: 485000,
  yearBought: 1985,
  improvementPct: 0.54,
  state: "CA",
  customStateTaxRate: 0.133,
  grossAnnualIncome: 137664,
  vacancyPct: 0.03,
  annualExpenses: 28918.54,
  interestRate: 0.071,
  amortizationYears: 20,
};

const DEMO_STEPS = [
  {
    title: "Enter Your Property Details",
    description: "Start by entering your current property's market value, loan balance, and purchase history in the Current Property section.",
    section: "Current Property",
  },
  {
    title: "Review Your Tax Exposure",
    description: "See the full tax consequence of selling without a 1031 exchange, including depreciation recapture, capital gains, and state taxes.",
    section: "Tax Consequence",
  },
  {
    title: "Visualize the Impact",
    description: "View charts showing where your proceeds go without an exchange vs. how much equity you preserve with a 1031.",
    section: "Tax Breakdown",
  },
  {
    title: "Model a Replacement Property",
    description: "Enter a potential replacement property to see projected cash flow, cash-on-cash return, and sensitivity analysis.",
    section: "Replacement Property",
  },
  {
    title: "Download Your Analysis",
    description: "Enter your contact details to generate a professional PDF summary of your 1031 exchange analysis.",
    section: "PDF Summary",
  },
];

export default function Calculator() {
  usePageTracking("1031_calculator");

  const [inputs, setInputs] = useState(DEFAULT_INPUTS);
  const [replacement, setReplacement] = useState({
    propertyValue: "",
    capRate: "",
    equityValue: "",
    interestRate: 0.055,
    amortizationYears: 30,
  });
  const [showDemo, setShowDemo] = useState(true);

  const calc = useTaxCalculations(inputs);

  // Merge inputs into calc for sections that need both
  const fullCalc = { ...inputs, ...calc };

  const hasReplacement = replacement.propertyValue && replacement.capRate;
  const replMetrics = hasReplacement
    ? calcReplacementMetrics(replacement, calc.netProceedsToExchange)
    : null;

  return (
    <div className="min-h-screen bg-[#f4f3f0]">
      {/* Dark Header */}
      <div className="bg-[#0a1628] py-8 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            1031 Exchange Evaluator
          </h1>
          <p className="text-slate-400 text-sm mb-5">
            Analyze your tax exposure and model replacement property scenarios
          </p>

          {/* Rate Badges */}
          <div className="flex flex-wrap gap-2">
            <Badge label="Depreciation Recapture" value="25%" />
            <Badge label="Capital Gains" value="20%" />
            <Badge label="NIIT" value="3.8%" />
            <Badge
              label={`${inputs.state} State`}
              value={`${(inputs.customStateTaxRate * 100).toFixed(1)}%`}
            />
            <Badge label="Combined Federal Rate" value="23.8%" highlight />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <CurrentPropertySection inputs={inputs} setInputs={setInputs} defaults={DEFAULT_INPUTS} />
        <TaxConsequenceSection calc={fullCalc} />
        <TaxBreakdownChart calc={fullCalc} />
        <ReplacementPropertySection
          replacement={replacement}
          setReplacement={setReplacement}
          netProceedsToExchange={calc.netProceedsToExchange}
        />
        <ComparisonSection calc={fullCalc} replMetrics={replMetrics} />
        <PdfSummarySection inputs={inputs} calc={fullCalc} replMetrics={replMetrics} />
      </div>

      {/* Demo Overlay */}
      {showDemo && (
        <DemoOverlay steps={DEMO_STEPS} onClose={() => setShowDemo(false)} />
      )}
    </div>
  );
}

function Badge({ label, value, highlight = false }) {
  return (
    <div
      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
        highlight
          ? "bg-[#c9a84c]/15 border-[#c9a84c]/30 text-[#c9a84c]"
          : "bg-white/5 border-white/10 text-slate-300"
      }`}
    >
      {label}{" "}
      <span className={`font-bold ${highlight ? "text-[#c9a84c]" : "text-white"}`}>{value}</span>
    </div>
  );
}
