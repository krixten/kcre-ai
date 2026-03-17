import React from "react";
import { RefreshCw } from "lucide-react";
import SectionWrap from "@/components/ui/SectionWrap";
import InputField, { CurrencyInputField } from "@/components/calculator/InputField";
import MetricCard from "@/components/ui/MetricCard";
import CapRateSensitivityTable from "@/components/calculator/CapRateSensitivityTable";
import { fmt } from "@/utils/format";
import { calcReplacementMetrics } from "@/components/calculator/useTaxCalculations";

export default function ReplacementPropertySection({ replacement, setReplacement, netProceedsToExchange }) {
  const update = (key) => (val) => setReplacement((prev) => ({ ...prev, [key]: val }));

  const hasValues = replacement.propertyValue && replacement.capRate;
  const metrics = hasValues ? calcReplacementMetrics(replacement, netProceedsToExchange) : null;

  return (
    <SectionWrap icon={RefreshCw} title="Replacement Property Analysis" subtitle="Model your 1031 exchange replacement property" step={4}>
      <div className="mt-5">
        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <CurrencyInputField
            label="Property Value"
            value={replacement.propertyValue}
            onChange={update("propertyValue")}
          />
          <InputField
            label="Cap Rate"
            value={replacement.capRate ? (Number(replacement.capRate) * 100).toFixed(2) : ""}
            onChange={(v) => update("capRate")(v / 100)}
            suffix="%"
            step={0.1}
          />
          <div>
            <CurrencyInputField
              label="Equity / Down Payment"
              value={replacement.equityValue}
              onChange={update("equityValue")}
            />
            {(!replacement.equityValue && replacement.equityValue !== 0) && (
              <p className="text-xs text-[#c9a84c] mt-1">
                Auto-filled: {fmt(netProceedsToExchange)} from exchange proceeds
              </p>
            )}
          </div>
          <InputField
            label="Interest Rate"
            value={(Number(replacement.interestRate) * 100).toFixed(1)}
            onChange={(v) => update("interestRate")(v / 100)}
            suffix="%"
            step={0.1}
          />
          <InputField
            label="Amortization Years"
            value={replacement.amortizationYears}
            onChange={update("amortizationYears")}
            suffix="yrs"
            step={1}
          />
        </div>

        {/* Calculated outputs */}
        {metrics && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">Equity Deployed</div>
                <div className="text-base font-semibold text-slate-800">{fmt(metrics.equity)}</div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">Loan Balance &amp; LTV</div>
                <div className="text-base font-semibold text-slate-800">
                  {fmt(metrics.loanBalance)}{" "}
                  <span className="text-xs font-normal text-slate-400">({fmt(metrics.ltv, "pct")} LTV)</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">Annual Debt Service</div>
                <div className="text-base font-semibold text-slate-800">{fmt(metrics.annualDebtService)}</div>
              </div>
            </div>

            {/* Performance Metrics */}
            <h4 className="text-sm font-semibold text-slate-800 mt-6 mb-3">Performance Metrics</h4>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="Annual Cash Flow"
                value={fmt(metrics.cashFlowAfterDebt)}
                highlight
              />
              <MetricCard
                label="Monthly Cash Flow"
                value={fmt(metrics.cashFlowAfterDebt / 12)}
                highlight
              />
              <MetricCard
                label="Cash-on-Cash Return"
                value={fmt(metrics.cashOnCash, "pct")}
              />
              <MetricCard
                label="Equity Deployed"
                value={fmt(metrics.equity)}
              />
            </div>

            {/* Sensitivity Table */}
            <div className="mt-8">
              <CapRateSensitivityTable
                replacement={replacement}
                netProceedsToExchange={netProceedsToExchange}
              />
            </div>
          </>
        )}

        {!hasValues && (
          <div className="mt-6 text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            <p className="text-sm text-slate-400">
              Enter a property value and cap rate to see replacement property analysis
            </p>
          </div>
        )}
      </div>
    </SectionWrap>
  );
}
