import React from "react";

export default function MetricCard({ label, value, sublabel, highlight = false, className = "" }) {
  return (
    <div
      className={`rounded-xl p-5 border ${
        highlight
          ? "bg-[#0a1628] border-[#c9a84c]/20"
          : "bg-slate-50 border-slate-100"
      } ${className}`}
    >
      <div className={`text-xs font-medium mb-1 ${highlight ? "text-slate-400" : "text-slate-500"}`}>
        {label}
      </div>
      <div className={`text-xl font-bold ${highlight ? "text-[#c9a84c]" : "text-slate-800"}`}>
        {value}
      </div>
      {sublabel && (
        <div className={`text-xs mt-1 ${highlight ? "text-slate-500" : "text-slate-400"}`}>
          {sublabel}
        </div>
      )}
    </div>
  );
}
