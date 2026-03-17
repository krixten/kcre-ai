import React from "react";
import { fmt, fmtCompact } from "@/utils/format";
import { calcReplacementMetrics } from "@/components/calculator/useTaxCalculations";

function roundToNearest100K(val) {
  return Math.round(val / 100000) * 100000;
}

function getCoCColor(coc) {
  if (coc < 0) return "bg-red-50 text-red-700";
  if (coc < 0.05) return "bg-orange-50 text-orange-700";
  if (coc < 0.08) return "bg-yellow-50 text-yellow-700";
  return "bg-green-50 text-green-700";
}

export default function CapRateSensitivityTable({ replacement, netProceedsToExchange }) {
  const basePV = Number(replacement.propertyValue) || 0;
  const selectedCapRate = Number(replacement.capRate) || 0;

  const capRates = [0.04, 0.05, 0.06, 0.07, 0.08, 0.09, 0.10];

  const pvMultipliers = [0.60, 0.80, 1.0, 1.20, 1.40];
  const propertyValues = pvMultipliers.map((m) => roundToNearest100K(basePV * m));

  const selectedCapRateCol = capRates.reduce((closest, cr) =>
    Math.abs(cr - selectedCapRate) < Math.abs(closest - selectedCapRate) ? cr : closest
  , capRates[0]);

  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-800 mb-1">Cap Rate Sensitivity Analysis</h4>
      <p className="text-xs text-slate-400 mb-4">Annual Cash Flow &amp; Cash-on-Cash by property value and cap rate</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="text-left py-2 px-3 bg-slate-100 rounded-tl-lg font-medium text-slate-600">
                Property Value
              </th>
              {capRates.map((cr) => (
                <th
                  key={cr}
                  className={`py-2 px-3 font-medium text-center ${
                    cr === selectedCapRateCol
                      ? "bg-[#c9a84c]/20 text-[#8b7533]"
                      : "bg-slate-100 text-slate-600"
                  } ${cr === capRates[capRates.length - 1] ? "rounded-tr-lg" : ""}`}
                >
                  {(cr * 100).toFixed(0)}%
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {propertyValues.map((pv, rowIdx) => {
              const isSelectedRow = pv === roundToNearest100K(basePV);
              return (
                <tr key={rowIdx} className={isSelectedRow ? "font-semibold" : ""}>
                  <td
                    className={`py-2.5 px-3 border-b border-slate-50 ${
                      isSelectedRow ? "bg-[#c9a84c]/10 text-[#8b7533]" : "text-slate-700"
                    }`}
                  >
                    {fmtCompact(pv)}
                  </td>
                  {capRates.map((cr) => {
                    const m = calcReplacementMetrics(
                      { ...replacement, propertyValue: pv, capRate: cr },
                      netProceedsToExchange
                    );
                    const isHighlightCol = cr === selectedCapRateCol;
                    const isHighlight = isSelectedRow && isHighlightCol;
                    const colorClass = getCoCColor(m.cashOnCash);

                    return (
                      <td
                        key={cr}
                        className={`py-2.5 px-3 text-center border-b border-slate-50 ${
                          isHighlight
                            ? "bg-[#c9a84c]/20 ring-2 ring-[#c9a84c]/40 ring-inset"
                            : isHighlightCol
                            ? "bg-[#c9a84c]/5"
                            : isSelectedRow
                            ? "bg-[#c9a84c]/5"
                            : ""
                        }`}
                      >
                        <div className={`rounded px-1.5 py-0.5 inline-block ${colorClass}`}>
                          <div>{fmtCompact(m.cashFlowAfterDebt)}</div>
                          <div className="text-[10px] opacity-70">{fmt(m.cashOnCash, "pct")}</div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-3 mt-3">
        {[
          ["bg-green-50", "CoC >= 8%"],
          ["bg-yellow-50", "CoC 5-8%"],
          ["bg-orange-50", "CoC 0-5%"],
          ["bg-red-50", "Negative"],
        ].map(([bg, label]) => (
          <div key={label} className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <div className={`w-3 h-3 rounded-sm ${bg} border border-slate-200`} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
