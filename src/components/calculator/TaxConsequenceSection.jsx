import React from "react";
import { Scale } from "lucide-react";
import SectionWrap from "@/components/ui/SectionWrap";
import { fmt } from "@/utils/format";

function Row({ label, value, bold = false, color = "" }) {
  return (
    <div className={`flex justify-between items-center py-2 ${bold ? "font-semibold" : ""}`}>
      <span className="text-sm text-slate-600">{label}</span>
      <span className={`text-sm font-medium ${color || "text-slate-800"}`}>{value}</span>
    </div>
  );
}

export default function TaxConsequenceSection({ calc }) {
  const {
    estimatedMarketValue,
    outstandingLoanBalance,
    netEquity,
    sellingCosts,
    netProceedsToExchange,
    noi,
    annualDebtService,
    cashFlowAfterDebt,
    capRate,
    originalPurchasePrice,
    accumulatedDepreciation,
    costBasis,
    totalRealizedGain,
    depreciationRecaptureTax,
    ltCapGainsTax,
    stateTax,
    totalTaxLiability,
    equityAvailableWithoutExchange,
  } = calc;

  return (
    <SectionWrap icon={Scale} title="Tax Consequence Analysis" subtitle="Impact of selling without a 1031 Exchange" step={2}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
        {/* Left - Current Position */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 mb-3">Current Position</h4>
          <div className="bg-slate-50 rounded-xl p-5 space-y-0 divide-y divide-slate-100">
            <Row label="Estimated Market Value" value={fmt(estimatedMarketValue)} />
            <Row label="Outstanding Loan" value={fmt(outstandingLoanBalance)} />
            <Row label="Net Equity" value={fmt(netEquity)} bold />
            <Row label="Selling Costs" value={fmt(sellingCosts)} color="text-red-500" />
            <Row label="Net Proceeds to Exchange" value={fmt(netProceedsToExchange)} bold />
            <Row label="Net Operating Income" value={fmt(noi)} />
            <Row label="Annual Debt Service" value={fmt(annualDebtService)} />
            <Row label="Cash Flow After Debt" value={fmt(cashFlowAfterDebt)} />
            <Row label="Cap Rate" value={fmt(capRate, "pct")} />
          </div>
        </div>

        {/* Right - Tax Consequence */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 mb-3">Tax Consequence</h4>
          <div className="bg-slate-50 rounded-xl p-5 space-y-0 divide-y divide-slate-100">
            <Row label="Original Purchase Price" value={fmt(originalPurchasePrice)} />
            <Row label="Accumulated Depreciation" value={fmt(accumulatedDepreciation)} />
            <Row label="Adjusted Cost Basis" value={fmt(costBasis)} bold />
            <Row label="Total Realized Gain" value={fmt(totalRealizedGain)} bold />
            <div className="pt-3 mt-1">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Tax Breakdown</div>
            </div>
            <Row label="Depreciation Recapture (25%)" value={fmt(depreciationRecaptureTax)} color="text-red-500" />
            <Row label="LT Capital Gains + NIIT (23.8%)" value={fmt(ltCapGainsTax)} color="text-red-500" />
            <Row label="State Capital Gains Tax" value={fmt(stateTax)} color="text-red-500" />
          </div>

          {/* Total Tax Liability Badge */}
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 flex justify-between items-center">
            <span className="text-sm font-semibold text-red-700">Total Tax Liability</span>
            <span className="text-lg font-bold text-red-600">{fmt(totalTaxLiability)}</span>
          </div>

          {/* Equity callouts */}
          <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-4 flex justify-between items-center">
            <span className="text-sm text-red-700">Equity Available Without Exchange</span>
            <span className="text-sm font-bold text-red-600">{fmt(equityAvailableWithoutExchange)}</span>
          </div>
          <div className="mt-3 bg-[#c9a84c]/10 border border-[#c9a84c]/30 rounded-xl p-4 flex justify-between items-center">
            <span className="text-sm text-[#8b7533]">Equity Protected via 1031 Exchange</span>
            <span className="text-sm font-bold text-[#c9a84c]">{fmt(netProceedsToExchange)}</span>
          </div>
        </div>
      </div>
    </SectionWrap>
  );
}
