import React, { useState, useMemo } from "react";
import {
  Building2,
  DollarSign,
  Gift,
  BarChart3,
  ChevronDown,
  Info,
  Hammer,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import usePageTracking from "@/components/tracking/usePageTracking";
import InputField, { CurrencyInputField } from "@/components/calculator/InputField";
import SectionWrap from "@/components/ui/SectionWrap";
import MetricCard from "@/components/ui/MetricCard";
import EffectiveRentPdf from "@/components/calculator/EffectiveRentPdf";
import { fmt, fmtCompact } from "@/utils/format";

const DEFAULTS = {
  address: "",
  squareFootage: 2504,
  leaseTerm: 60,
  askingRentPSFMo: 3.0,
  nnnPSFMo: 0.5,
  annualEscalation: 0.03,
  freeRentMonths: 0,
  tiAllowancePSF: 0,
  constructionCostPSF: 0,
  constructionDeposit: 0,
  otherTenantCosts: 0,
};

export default function EffectiveRent() {
  usePageTracking("EffectiveRent");

  const [inputs, setInputs] = useState(DEFAULTS);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const set = (key) => (val) => setInputs((prev) => ({ ...prev, [key]: val }));
  const setAddress = (e) => setInputs((prev) => ({ ...prev, address: e.target.value }));

  const calc = useMemo(() => {
    const {
      squareFootage,
      leaseTerm,
      askingRentPSFMo,
      annualEscalation,
      freeRentMonths,
      tiAllowancePSF,
      constructionCostPSF,
      constructionDeposit,
    } = inputs;

    const totalYears = Math.ceil(leaseTerm / 12);
    const yearlyData = [];
    let totalBaseRent = 0;

    for (let yr = 0; yr < totalYears; yr++) {
      const monthsThisYear =
        yr < totalYears - 1 ? 12 : leaseTerm - yr * 12;
      const yearlyRent =
        askingRentPSFMo *
        Math.pow(1 + annualEscalation, yr) *
        squareFootage *
        monthsThisYear;
      totalBaseRent += yearlyRent;
      yearlyData.push({
        year: yr + 1,
        baseRent: yearlyRent,
        credits: 0,
        netRent: yearlyRent,
      });
    }

    const freeRentValue = askingRentPSFMo * squareFootage * freeRentMonths;
    const tiTotal = tiAllowancePSF * squareFootage;
    const constructionTotal =
      constructionCostPSF * squareFootage + constructionDeposit;
    const totalCredits = freeRentValue + tiTotal;

    const netTotalObligation =
      totalBaseRent + constructionTotal - tiTotal - freeRentValue;
    const effectiveRentPSFMo =
      squareFootage > 0 && leaseTerm > 0
        ? netTotalObligation / leaseTerm / squareFootage
        : 0;
    const totalAskingCost = askingRentPSFMo * squareFootage * leaseTerm;
    const savings = totalAskingCost - netTotalObligation;
    const savingsPct = totalAskingCost > 0 ? savings / totalAskingCost : 0;

    // Distribute credits across years proportionally
    let remainingCredits = totalCredits;
    for (let i = 0; i < yearlyData.length && remainingCredits > 0; i++) {
      const applied = Math.min(remainingCredits, yearlyData[i].baseRent);
      yearlyData[i].credits = applied;
      yearlyData[i].netRent = yearlyData[i].baseRent - applied;
      remainingCredits -= applied;
    }

    return {
      totalBaseRent,
      freeRentValue,
      tiTotal,
      constructionTotal,
      totalCredits,
      netTotalObligation,
      effectiveRentPSFMo,
      savings,
      savingsPct,
      yearlyData,
    };
  }, [inputs]);

  const annualBaseRent = inputs.askingRentPSFMo * inputs.squareFootage * 12;

  const chartData = calc.yearlyData.map((yr) => ({
    name: `Year ${yr.year}`,
    "Base Rent": Math.round(yr.baseRent),
    "Credits Applied": Math.round(yr.credits),
  }));

  return (
    <div className="min-h-screen bg-[#f4f3f0]">
      {/* Header */}
      <div className="bg-[#0a1628] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#c9a84c]/5 rounded-full blur-3xl" />
        <div className="max-w-4xl mx-auto px-6 py-14 relative">
          <h1 className="text-3xl md:text-4xl font-light text-white mb-3 m-0">
            Effective Rent <span className="text-[#c9a84c] font-semibold">Calculator</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl leading-relaxed mb-6 m-0">
            The asking rent is rarely what you actually pay. Factor in free rent, tenant improvement
            allowances, and escalations to determine your true all-in lease cost.
          </p>
          {/* Badges */}
          <div className="flex flex-wrap gap-3">
            <span className="text-xs font-semibold text-slate-300 bg-slate-700/50 px-4 py-1.5 rounded-full border border-slate-600/50">
              Asking Rent: ${inputs.askingRentPSFMo.toFixed(2)}/SF/Mo
            </span>
            <span className="text-xs font-bold text-[#0a1628] bg-[#c9a84c] px-4 py-1.5 rounded-full">
              Effective Rent: ${calc.effectiveRentPSFMo.toFixed(2)}/SF/Mo
            </span>
            <span className="text-xs font-bold text-[#0a1628] bg-[#c9a84c] px-4 py-1.5 rounded-full">
              Net Obligation: {fmtCompact(calc.netTotalObligation)}
            </span>
            <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20">
              Savings: {(calc.savingsPct * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        {/* Section 1: Lease Parameters */}
        <SectionWrap icon={Building2} title="Lease Parameters" subtitle="Define the core lease terms" step={1}>
          <div className="pt-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">Property Address</label>
              <input
                type="text"
                value={inputs.address}
                onChange={setAddress}
                placeholder="123 Main St, City, State (optional)"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] bg-white text-slate-800"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <InputField
                label="Rentable Square Footage"
                value={inputs.squareFootage}
                onChange={set("squareFootage")}
                suffix="SF"
              />
              <InputField
                label="Lease Term"
                value={inputs.leaseTerm}
                onChange={set("leaseTerm")}
                suffix="months"
              />
              <InputField
                label="Annual Rent Escalation"
                value={(inputs.annualEscalation * 100).toFixed(1)}
                onChange={(v) => set("annualEscalation")(v / 100)}
                suffix="%"
              />
            </div>
          </div>
        </SectionWrap>

        {/* Section 2: Rent */}
        <SectionWrap icon={DollarSign} title="Rent" subtitle="Base rent and calculated annual cost" step={2}>
          <div className="pt-5 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <CurrencyInputField
                label="Asking Base Rent ($/SF/Mo)"
                value={inputs.askingRentPSFMo}
                onChange={set("askingRentPSFMo")}
              />
              <CurrencyInputField
                label="Annual Base Rent"
                value={annualBaseRent}
                readOnly
              />
            </div>
          </div>
        </SectionWrap>

        {/* Section 3: Tenant Concessions & Credits */}
        <SectionWrap icon={Gift} title="Tenant Concessions & Credits" subtitle="Negotiate better terms to reduce your effective cost" step={3}>
          <div className="pt-5 space-y-5">
            {/* Info box */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
              <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700 leading-relaxed m-0">
                When negotiating a lease, tenants can request concessions that reduce the true cost
                of the deal. Free rent periods, Tenant Improvement (TI) Allowances, and other
                credits reduce your effective rent significantly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField
                label="Free Rent Period"
                value={inputs.freeRentMonths}
                onChange={set("freeRentMonths")}
                suffix="months"
              />
              <CurrencyInputField
                label="TI Allowance ($/SF)"
                value={inputs.tiAllowancePSF}
                onChange={set("tiAllowancePSF")}
              />
            </div>

            {/* Advanced toggle */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-700 bg-transparent border-0 cursor-pointer transition-colors"
            >
              <Hammer className="w-3.5 h-3.5" />
              Advanced: Construction Costs
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`}
              />
            </button>

            {showAdvanced && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pl-4 border-l-2 border-slate-200">
                <CurrencyInputField
                  label="Construction Cost ($/SF)"
                  value={inputs.constructionCostPSF}
                  onChange={set("constructionCostPSF")}
                />
                <CurrencyInputField
                  label="Construction Deposit"
                  value={inputs.constructionDeposit}
                  onChange={set("constructionDeposit")}
                />
              </div>
            )}

            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <div className="text-xs text-emerald-600 font-medium mb-1">Free Rent Value</div>
                <div className="text-lg font-bold text-emerald-700">{fmt(calc.freeRentValue)}</div>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <div className="text-xs text-emerald-600 font-medium mb-1">TI Allowance Total</div>
                <div className="text-lg font-bold text-emerald-700">{fmt(calc.tiTotal)}</div>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <div className="text-xs text-emerald-600 font-medium mb-1">Total Credits</div>
                <div className="text-lg font-bold text-emerald-700">{fmt(calc.totalCredits)}</div>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <div className="text-xs text-slate-500 font-medium mb-1">Construction Cost</div>
                <div className="text-lg font-bold text-slate-700">{fmt(calc.constructionTotal)}</div>
              </div>
            </div>
          </div>
        </SectionWrap>

        {/* Section 4: Effective Rent Summary */}
        <SectionWrap icon={BarChart3} title="Effective Rent Summary" subtitle="Your true all-in lease cost" step={4}>
          <div className="pt-5 space-y-6">
            {/* 4 Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                label="Asking Rent"
                value={`$${inputs.askingRentPSFMo.toFixed(2)}`}
                sublabel="/SF/Mo"
              />
              <MetricCard
                label="Effective Rent"
                value={`$${calc.effectiveRentPSFMo.toFixed(2)}`}
                sublabel="/SF/Mo"
                highlight
              />
              <MetricCard
                label="Effective Rent"
                value={`$${(calc.effectiveRentPSFMo * 12).toFixed(2)}`}
                sublabel="/SF/Yr"
                highlight
              />
              <MetricCard
                label="Total Savings"
                value={fmtCompact(calc.savings)}
                sublabel={`${(calc.savingsPct * 100).toFixed(1)}% savings`}
                className="!bg-emerald-50 !border-emerald-100"
              />
            </div>

            {/* Deal Value Breakdown Table */}
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700 m-0">Deal Value Breakdown</h4>
              </div>
              <div className="divide-y divide-slate-100">
                <div className="flex justify-between px-5 py-3">
                  <span className="text-sm text-slate-600">Total Base Rent</span>
                  <span className="text-sm font-semibold text-slate-800">{fmt(calc.totalBaseRent)}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-sm text-slate-600">Construction Costs</span>
                  <span className="text-sm font-semibold text-slate-800">{fmt(calc.constructionTotal)}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-sm text-emerald-600">Free Rent Credit</span>
                  <span className="text-sm font-semibold text-emerald-600">{fmt(-calc.freeRentValue)}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-sm text-emerald-600">TI Allowance Credit</span>
                  <span className="text-sm font-semibold text-emerald-600">{fmt(-calc.tiTotal)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center px-5 py-4 bg-[#0a1628]">
                <span className="text-sm font-bold text-[#c9a84c]">NET TOTAL OBLIGATION</span>
                <div className="text-right">
                  <span className="text-lg font-bold text-[#c9a84c]">{fmt(calc.netTotalObligation)}</span>
                  <span className="text-xs text-slate-400 ml-2">
                    ({fmt(Math.round(calc.netTotalObligation / (inputs.leaseTerm || 1)))}/mo)
                  </span>
                </div>
              </div>
            </div>

            {/* Asking vs Effective Comparison */}
            <div className="bg-[#0a1628] rounded-xl border border-[#c9a84c]/20 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-700/50">
                <h4 className="text-xs font-bold tracking-wider text-[#c9a84c] m-0">
                  ASKING VS. EFFECTIVE RENT COMPARISON
                </h4>
              </div>
              <div className="grid grid-cols-3 divide-x divide-slate-700/50">
                <div className="p-5 text-center">
                  <div className="text-xs text-slate-400 mb-2">Asking Rent</div>
                  <div className="text-xl font-bold text-white">${inputs.askingRentPSFMo.toFixed(2)}</div>
                  <div className="text-xs text-slate-500 mt-1">/SF/Mo</div>
                  <div className="text-sm text-slate-400 mt-2">
                    ${(inputs.askingRentPSFMo * 12).toFixed(2)}/yr
                  </div>
                </div>
                <div className="p-5 text-center">
                  <div className="text-xs text-slate-400 mb-2">Effective Rent</div>
                  <div className="text-xl font-bold text-[#c9a84c]">
                    ${calc.effectiveRentPSFMo.toFixed(2)}
                  </div>
                  <div className="text-xs text-[#c9a84c]/60 mt-1">/SF/Mo</div>
                  <div className="text-sm text-[#c9a84c]/80 mt-2">
                    ${(calc.effectiveRentPSFMo * 12).toFixed(2)}/yr
                  </div>
                </div>
                <div className="p-5 text-center">
                  <div className="text-xs text-slate-400 mb-2">You Save</div>
                  <div className="text-xl font-bold text-emerald-400">{fmtCompact(calc.savings)}</div>
                  <div className="text-xs text-emerald-400/60 mt-1">
                    over {inputs.leaseTerm}-month term
                  </div>
                  <div className="text-sm text-emerald-400/80 mt-2">
                    {(calc.savingsPct * 100).toFixed(1)}% savings
                  </div>
                </div>
              </div>
            </div>

            {/* Year-by-Year Breakdown */}
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-4 m-0">
                Year-by-Year Rent Breakdown
              </h4>

              {/* Chart */}
              <div className="bg-white rounded-xl border border-slate-100 p-5 mb-4">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v) => fmtCompact(v)}
                    />
                    <Tooltip
                      formatter={(v) => fmt(v)}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="Base Rent"
                      stackId="a"
                      fill="#c9a84c"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="Credits Applied"
                      stackId="a"
                      fill="#10b981"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500">Year</th>
                      <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500">Base Rent</th>
                      <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500">Credits Applied</th>
                      <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500">Net Rent</th>
                      <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500">Cumulative Net Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {(() => {
                      let cumulative = 0;
                      return calc.yearlyData.map((yr) => {
                        cumulative += yr.netRent;
                        return (
                          <tr key={yr.year} className="hover:bg-slate-50/50">
                            <td className="px-5 py-3 font-medium text-slate-700">Year {yr.year}</td>
                            <td className="px-5 py-3 text-right text-slate-700">{fmt(yr.baseRent)}</td>
                            <td className="px-5 py-3 text-right text-emerald-600">{fmt(-yr.credits)}</td>
                            <td className="px-5 py-3 text-right text-slate-700">{fmt(yr.netRent)}</td>
                            <td className="px-5 py-3 text-right font-medium text-slate-800">{fmt(cumulative)}</td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 border-t border-slate-200">
                      <td className="px-5 py-3 font-bold text-slate-800">Total</td>
                      <td className="px-5 py-3 text-right font-bold text-slate-800">{fmt(calc.totalBaseRent)}</td>
                      <td className="px-5 py-3 text-right font-bold text-emerald-600">
                        {fmt(-(calc.freeRentValue + calc.tiTotal))}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-800">
                        {fmt(calc.netTotalObligation)}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-800">
                        {fmt(calc.netTotalObligation)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </SectionWrap>

        {/* PDF Download / Lead Capture */}
        <EffectiveRentPdf inputs={inputs} calc={calc} />
      </div>
    </div>
  );
}
