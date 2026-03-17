import React from "react";
import { ArrowLeftRight } from "lucide-react";
import SectionWrap from "@/components/ui/SectionWrap";
import { fmt } from "@/utils/format";

function CompRow({ label, left, right, isTotal = false }) {
  return (
    <div className={`grid grid-cols-3 gap-4 py-3 ${isTotal ? "border-t-2 border-slate-600" : "border-b border-slate-700/50"}`}>
      <span className="text-sm text-slate-400">{label}</span>
      <span className={`text-sm text-center ${isTotal ? "text-red-400 font-bold text-base" : "text-red-300"}`}>
        {left}
      </span>
      <span className={`text-sm text-center ${isTotal ? "text-green-400 font-bold text-base" : "text-green-300"}`}>
        {right}
      </span>
    </div>
  );
}

export default function ComparisonSection({ calc, replMetrics }) {
  const {
    estimatedMarketValue,
    sellingCosts,
    depreciationRecaptureTax,
    ltCapGainsTax,
    stateTax,
    totalTaxLiability,
    equityAvailableWithoutExchange,
    netProceedsToExchange,
  } = calc;

  const grossProceeds = estimatedMarketValue - sellingCosts;
  const taxDeferred = totalTaxLiability;

  return (
    <SectionWrap icon={ArrowLeftRight} title="Side-by-Side Comparison" subtitle="Taxable sale vs 1031 Exchange" step={5}>
      <div className="mt-5 bg-[#0a1628] rounded-2xl p-6 text-white">
        {/* Headers */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div />
          <div className="text-center">
            <span className="inline-block px-3 py-1 bg-red-500/20 text-red-400 text-xs font-semibold rounded-full">
              Sell Without Exchange
            </span>
          </div>
          <div className="text-center">
            <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full">
              1031 Exchange
            </span>
          </div>
        </div>

        <CompRow label="Gross Proceeds" left={fmt(grossProceeds)} right={fmt(grossProceeds)} />
        <CompRow label="Depreciation Recapture Tax" left={fmt(depreciationRecaptureTax)} right={fmt(0)} />
        <CompRow label="LT Capital Gains Tax" left={fmt(ltCapGainsTax)} right={fmt(0)} />
        <CompRow label="State Tax" left={fmt(stateTax)} right={fmt(0)} />
        <CompRow
          label="Total Tax Liability"
          left={fmt(totalTaxLiability)}
          right={fmt(0)}
          isTotal
        />
        <CompRow
          label="Equity Available"
          left={fmt(equityAvailableWithoutExchange)}
          right={fmt(netProceedsToExchange)}
        />

        {/* Replacement property rows */}
        {replMetrics && (
          <>
            <CompRow
              label="Annual Cash Flow"
              left="--"
              right={fmt(replMetrics.cashFlowAfterDebt)}
            />
            <CompRow
              label="Cap Rate"
              left="--"
              right={fmt(replMetrics.noi / replMetrics.propertyValue, "pct")}
            />
          </>
        )}

        {/* Gold callout */}
        <div className="mt-6 bg-[#c9a84c]/15 border border-[#c9a84c]/30 rounded-xl p-4 text-center">
          <p className="text-[#c9a84c] font-semibold text-sm mb-1">Tax Deferred &amp; Capital Preserved</p>
          <p className="text-2xl font-bold text-[#c9a84c]">{fmt(taxDeferred)}</p>
          <p className="text-xs text-slate-400 mt-1">in taxes deferred through 1031 Exchange</p>
        </div>

        {/* Cash flow improvement card */}
        {replMetrics && replMetrics.cashFlowAfterDebt > 0 && (
          <div className="mt-4 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-center">
            <p className="text-blue-300 text-sm font-medium">Projected Annual Cash Flow Improvement</p>
            <p className="text-xl font-bold text-blue-400 mt-1">
              {fmt(replMetrics.cashFlowAfterDebt)}
              <span className="text-xs font-normal text-blue-300 ml-2">
                ({fmt(replMetrics.cashFlowAfterDebt / 12)}/mo)
              </span>
            </p>
          </div>
        )}
      </div>
    </SectionWrap>
  );
}
