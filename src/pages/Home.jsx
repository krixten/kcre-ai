import React from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Building2, FileText } from "lucide-react";
import usePageTracking from "@/components/tracking/usePageTracking";

const tools = [
  {
    title: "1031 Exchange Evaluator",
    subtitle: "TAX-DEFERRED EXCHANGE",
    description: "Evaluate tax implications and quantify the financial benefit of a tax-deferred exchange.",
    path: "/calculator",
    icon: RefreshCw,
    color: "#c9a84c",
    bgColor: "bg-[#c9a84c]/10",
  },
  {
    title: "Sale Leaseback Calculator",
    subtitle: "MONETIZE YOUR REAL ESTATE",
    description: "Calculate implied property valuation, project occupancy costs, compare scenarios, and stress test against rate movements.",
    path: "/sale-leaseback",
    icon: Building2,
    color: "#3b82f6",
    bgColor: "bg-blue-500/10",
  },
  {
    title: "Effective Rent Calculator",
    subtitle: "TRUE COST OF LEASING",
    description: "Factor in free rent, tenant improvement allowances, and escalations to determine your true all-in lease cost.",
    path: "/effective-rent",
    icon: FileText,
    color: "#10b981",
    bgColor: "bg-emerald-500/10",
  },
];

function ToolCard({ title, subtitle, description, path, icon: Icon, color, bgColor }) {
  return (
    <Link
      to={path}
      className="group block no-underline"
    >
      <div className="relative bg-gradient-to-br from-[#0e1c33] to-[#0a1628] rounded-2xl p-7 border border-slate-700/50 hover:border-[#c9a84c]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#c9a84c]/5 hover:-translate-y-1 h-full">
        <div className="absolute top-5 right-5">
          <span className="text-[10px] font-bold tracking-wider text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
            AVAILABLE NOW
          </span>
        </div>
        <div className={`w-12 h-12 rounded-xl ${bgColor} flex items-center justify-center mb-5`}>
          <Icon className="w-6 h-6" style={{ color }} />
        </div>
        <div className="text-xs font-bold tracking-widest mb-2" style={{ color }}>
          {subtitle}
        </div>
        <h3 className="text-xl font-bold text-white mb-3 m-0">{title}</h3>
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-400 group-hover:text-[#c9a84c] transition-colors">
          Open Calculator <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  usePageTracking("Home");

  return (
    <div>
      {/* Hero */}
      <div className="bg-[#0a1628] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#c9a84c]/5 rounded-full blur-3xl" />
        <div className="max-w-4xl mx-auto px-6 py-20 text-center relative">
          <div className="text-xs font-bold tracking-[0.3em] text-slate-400 mb-4">
            COMMERCIAL REAL ESTATE INTELLIGENCE
          </div>
          <h1 className="text-5xl md:text-6xl font-light text-white mb-6 m-0">
            KCRE<span className="text-[#c9a84c] font-semibold">.AI</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed mb-8 m-0">
            Professional-grade financial analysis tools for commercial real estate investors, advisors, and operators. Model complex transactions with clarity and confidence.
          </p>
          <div className="inline-flex items-center gap-2 text-sm text-slate-500 border border-slate-700 rounded-full px-5 py-2">
            SELECT A TOOL BELOW
          </div>
        </div>
      </div>

      {/* Tool Cards */}
      <div className="bg-[#0a1628] pb-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <ToolCard key={tool.path} {...tool} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
