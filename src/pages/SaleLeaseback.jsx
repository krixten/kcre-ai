import React, { useState, useMemo } from "react";
import {
  DollarSign, Building2, BarChart3, GitCompareArrows, Activity,
  Plus, Trash2, ChevronDown, Settings,
} from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import { fmt, fmtCompact } from "@/utils/format";
import InputField, { CurrencyInputField } from "@/components/calculator/InputField";
import SectionWrap from "@/components/ui/SectionWrap";
import MetricCard from "@/components/ui/MetricCard";
import LeasebackPdfSection from "@/components/calculator/LeasebackPdfSection";
import usePageTracking from "@/components/tracking/usePageTracking";

/* ── defaults ── */
const DEFAULTS = {
  propertySF: 21788,
  monthlyRentPerSF: 1.80,
  capRate: 0.055,
  mgmtFeePct: 0.03,
  showAdvanced: false,
  annualInsurance: 50000,
  propTaxRate: 0.01241,
  leaseTerm: 5,
  rentEsc: 0.03,
  propTaxEsc: 0.02,
  insuranceEsc: 0.05,
  extraExpenses: [],
  scA_rent: 1.90, scA_cap: 0.0525,
  scB_rent: 1.70, scB_cap: 0.0575,
  baseMarketRate: 0.04,
  capSpreadBps: 125,
};

/* ── helpers ── */
const pct = (v) => (v * 100).toFixed(2) + "%";
const pct1 = (v) => (v * 100).toFixed(1) + "%";

function calcScenario(sf, rent, cap, mgmt) {
  const annualRent = sf * rent * 12;
  const noi = annualRent * (1 - mgmt);
  const price = noi / cap;
  return { annualRent, noi, price, priceSF: price / sf };
}

function buildYearlyData(sf, rent, taxRate, insurance, rentEsc, taxEsc, insEsc, leaseTerm, extraExpenses, salePrice) {
  const rows = [];
  for (let yr = 1; yr <= leaseTerm; yr++) {
    const r = sf * rent * 12 * Math.pow(1 + rentEsc, yr - 1);
    const t = salePrice * taxRate * Math.pow(1 + taxEsc, yr - 1);
    const ins = insurance * Math.pow(1 + insEsc, yr - 1);
    const extra = extraExpenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    rows.push({ year: yr, rent: r, tax: t, insurance: ins, extra, total: r + t + ins + extra });
  }
  return rows;
}

/* ── sensitivity matrix config ── */
const SENS_CAPS = [0.03, 0.04, 0.05, 0.06];
const SENS_RENTS = (base) => [base, base + 0.10, base - 0.10];

/* ── stress test config ── */
const STRESS_OFFSETS = [-0.015, -0.01, -0.005, 0, 0.005, 0.01, 0.015];

/* ══════════════════════════════════════════════════ */
export default function SaleLeaseback() {
  usePageTracking("sale_leaseback");

  const [s, setS] = useState(DEFAULTS);
  const set = (k) => (v) => setS((p) => ({ ...p, [k]: v }));
  const setVal = (k, v) => setS((p) => ({ ...p, [k]: v }));

  /* ── core calcs ── */
  const core = useMemo(() => {
    const annualRent = s.propertySF * s.monthlyRentPerSF * 12;
    const noi = annualRent * (1 - s.mgmtFeePct);
    const impliedSalePrice = noi / s.capRate;
    const pricePerSF = impliedSalePrice / s.propertySF;
    return { annualRent, noi, impliedSalePrice, pricePerSF };
  }, [s.propertySF, s.monthlyRentPerSF, s.capRate, s.mgmtFeePct]);

  /* ── occupancy ── */
  const yearlyData = useMemo(
    () =>
      buildYearlyData(
        s.propertySF, s.monthlyRentPerSF, s.propTaxRate, s.annualInsurance,
        s.rentEsc, s.propTaxEsc, s.insuranceEsc, s.leaseTerm, s.extraExpenses,
        core.impliedSalePrice,
      ),
    [s, core.impliedSalePrice],
  );

  const yr1 = yearlyData[0] || { rent: 0, tax: 0, insurance: 0, extra: 0, total: 0 };
  const yr1Monthly = yr1.total / 12;
  const yr1RentSFMo = (yr1.rent / s.propertySF / 12);
  const yr1NNNSFMo = (yr1.total / s.propertySF / 12);
  const multiYearTotal = yearlyData.reduce((a, r) => a + r.total, 0);

  /* ── scenarios ── */
  const scA = useMemo(() => calcScenario(s.propertySF, s.scA_rent, s.scA_cap, s.mgmtFeePct), [s.propertySF, s.scA_rent, s.scA_cap, s.mgmtFeePct]);
  const scB = useMemo(() => calcScenario(s.propertySF, s.scB_rent, s.scB_cap, s.mgmtFeePct), [s.propertySF, s.scB_rent, s.scB_cap, s.mgmtFeePct]);

  const scA_yearly = useMemo(
    () => buildYearlyData(s.propertySF, s.scA_rent, s.propTaxRate, s.annualInsurance, s.rentEsc, s.propTaxEsc, s.insuranceEsc, s.leaseTerm, s.extraExpenses, scA.price),
    [s, scA.price],
  );
  const scB_yearly = useMemo(
    () => buildYearlyData(s.propertySF, s.scB_rent, s.propTaxRate, s.annualInsurance, s.rentEsc, s.propTaxEsc, s.insuranceEsc, s.leaseTerm, s.extraExpenses, scB.price),
    [s, scB.price],
  );

  const scA_5yr = scA_yearly.reduce((a, r) => a + r.total, 0);
  const scB_5yr = scB_yearly.reduce((a, r) => a + r.total, 0);
  const proceedsDiff = scA.price - scB.price;
  const costDiff5 = scA_5yr - scB_5yr;
  const netBenefit = proceedsDiff - costDiff5;

  /* ── stress test ── */
  const baseCap = s.baseMarketRate + s.capSpreadBps / 10000;
  const stressData = useMemo(() => {
    return STRESS_OFFSETS.map((off) => {
      const mr = s.baseMarketRate + off;
      const cap = mr + s.capSpreadBps / 10000;
      const noi = core.noi;
      const price = cap > 0 ? noi / cap : 0;
      const priceSF = price / s.propertySF;
      const basePrice = core.impliedSalePrice;
      return {
        label: pct1(mr),
        marketRate: mr,
        impliedCap: cap,
        price,
        priceSF,
        delta: price - basePrice,
        rentYield: price > 0 ? core.annualRent / price : 0,
      };
    });
  }, [s.baseMarketRate, s.capSpreadBps, core]);

  /* ── pdf data ── */
  const pdfData = {
    ...s,
    ...core,
    year1Tax: yr1.tax,
    year1Extra: yr1.extra,
    year1Total: yr1.total,
    year1Monthly: yr1Monthly,
    yearlyData,
    scA_price: scA.price, scA_priceSF: scA.priceSF,
    scB_price: scB.price, scB_priceSF: scB.priceSF,
  };

  /* ── extra expenses ── */
  const addExpense = () => setVal("extraExpenses", [...s.extraExpenses, { label: "", amount: 0 }]);
  const removeExpense = (i) => setVal("extraExpenses", s.extraExpenses.filter((_, idx) => idx !== i));
  const updateExpense = (i, key, val) => {
    const copy = [...s.extraExpenses];
    copy[i] = { ...copy[i], [key]: val };
    setVal("extraExpenses", copy);
  };

  /* ═══════════════ RENDER ═══════════════ */
  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Page Header ── */}
      <div className="bg-[#0a1628] border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <h1 className="text-3xl font-bold text-white m-0">Sale Leaseback Calculator</h1>
          <p className="text-slate-400 mt-2 text-sm">
            Model sale-leaseback scenarios, occupancy costs, and stress-test your assumptions.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            <Badge label="Asking/SF" value={"$" + s.monthlyRentPerSF.toFixed(2)} />
            <Badge label="NOI" value={fmtCompact(core.noi)} />
            <Badge label="Net Cap" value={pct(s.capRate)} />
            <Badge label="Sale Price" value={fmtCompact(core.impliedSalePrice)} gold />
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        {/* ═══ SECTION 1: Sale Price Calculator ═══ */}
        <SectionWrap icon={DollarSign} title="Sale Price Calculator" subtitle="Core inputs and implied valuation" step={1}>
          <div className="pt-6 space-y-6">
            {/* Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField label="Property Size (SF)" value={s.propertySF} onChange={set("propertySF")} suffix="SF" />
              <InputField label="Desired Monthly Rent ($/SF/Mo)" value={s.monthlyRentPerSF} onChange={set("monthlyRentPerSF")} prefix="$" step={0.01} />
            </div>

            {/* Cap Rate slider */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-2">
                Cap Rate: <span className="text-slate-800 font-semibold">{pct(s.capRate)}</span>
              </label>
              <input
                type="range" min={0.03} max={0.07} step={0.0025}
                value={s.capRate}
                onChange={(e) => setVal("capRate", parseFloat(e.target.value))}
                className="w-full accent-[#c9a84c]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>3.0%</span><span>7.0%</span>
              </div>
            </div>

            {/* Advanced toggle */}
            <button
              onClick={() => setVal("showAdvanced", !s.showAdvanced)}
              className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-700 bg-transparent border-0 cursor-pointer transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              Advanced Settings
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${s.showAdvanced ? "rotate-180" : ""}`} />
            </button>
            {s.showAdvanced && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField label="Management Fee (%)" value={(s.mgmtFeePct * 100).toFixed(1)} onChange={(v) => setVal("mgmtFeePct", v / 100)} suffix="%" step={0.1} />
              </div>
            )}

            {/* Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Annual Rent" value={fmt(core.annualRent)} />
              <MetricCard label="NOI" value={fmt(core.noi)} />
              <MetricCard label="Implied Sale Price" value={fmt(core.impliedSalePrice)} highlight />
              <MetricCard label="Price / SF" value={fmt(core.pricePerSF)} />
            </div>

            {/* Sensitivity Matrix */}
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Sensitivity Matrix</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr>
                      <th className="text-left p-2 text-slate-500 font-medium">Rent / SF / Mo</th>
                      {SENS_CAPS.map((c) => (
                        <th key={c} className="p-2 text-center text-slate-500 font-medium">{(c * 100).toFixed(0)}% Cap</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SENS_RENTS(s.monthlyRentPerSF).map((rent) => (
                      <tr key={rent}>
                        <td className="p-2 font-medium text-slate-600">${rent.toFixed(2)}</td>
                        {SENS_CAPS.map((cap) => {
                          const val = (s.propertySF * rent * 12 * (1 - s.mgmtFeePct)) / cap;
                          const isActive =
                            Math.abs(rent - s.monthlyRentPerSF) < 0.001 &&
                            Math.abs(cap - s.capRate) < 0.001;
                          return (
                            <td
                              key={cap}
                              className={`p-2 text-center font-semibold ${
                                isActive
                                  ? "bg-[#c9a84c]/15 text-[#c9a84c] rounded"
                                  : "text-slate-700"
                              }`}
                            >
                              {fmtCompact(val)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </SectionWrap>

        {/* ═══ SECTION 2: Occupancy Cost Analysis ═══ */}
        <SectionWrap icon={Building2} title="Occupancy Cost Analysis" subtitle="Year-by-year lease expense breakdown" step={2} defaultOpen={false}>
          <div className="pt-6 space-y-6">
            {/* Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <InputField label="Property Tax Rate (%)" value={(s.propTaxRate * 100).toFixed(3)} onChange={(v) => setVal("propTaxRate", v / 100)} suffix="%" step={0.001} />
              <CurrencyInputField label="Annual Insurance ($)" value={s.annualInsurance} onChange={set("annualInsurance")} />
              <InputField label="Lease Term (Years)" value={s.leaseTerm} onChange={set("leaseTerm")} suffix="yrs" min={1} max={30} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <InputField label="Rent Escalation (%/yr)" value={(s.rentEsc * 100).toFixed(1)} onChange={(v) => setVal("rentEsc", v / 100)} suffix="%" step={0.1} />
              <InputField label="Property Tax Esc (%/yr)" value={(s.propTaxEsc * 100).toFixed(1)} onChange={(v) => setVal("propTaxEsc", v / 100)} suffix="%" step={0.1} />
              <InputField label="Insurance Esc (%/yr)" value={(s.insuranceEsc * 100).toFixed(1)} onChange={(v) => setVal("insuranceEsc", v / 100)} suffix="%" step={0.1} />
            </div>

            {/* Extra Expenses */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-500">Extra Annual Expenses</label>
                <button onClick={addExpense} className="flex items-center gap-1 text-xs text-[#c9a84c] hover:text-[#d4b85c] bg-transparent border-0 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              {s.extraExpenses.map((exp, i) => (
                <div key={i} className="flex gap-3 mb-2 items-end">
                  <div className="flex-1">
                    <input
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30"
                      placeholder="Label"
                      value={exp.label}
                      onChange={(e) => updateExpense(i, "label", e.target.value)}
                    />
                  </div>
                  <div className="w-36">
                    <CurrencyInputField value={exp.amount} onChange={(v) => updateExpense(i, "amount", v)} />
                  </div>
                  <button onClick={() => removeExpense(i)} className="p-2 text-slate-400 hover:text-red-500 bg-transparent border-0 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Year 1 MetricCards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Base Rent" value={fmt(yr1.rent)} />
              <MetricCard label="Property Tax" value={fmt(yr1.tax)} />
              <MetricCard label="Insurance" value={fmt(yr1.insurance)} />
              <MetricCard label="Total Year 1" value={fmt(yr1.total)} highlight />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <MetricCard label="Monthly" value={fmt(yr1Monthly)} />
              <MetricCard label="Rent / SF / Mo" value={"$" + yr1RentSFMo.toFixed(2)} />
              <MetricCard label="NNN / SF / Mo" value={"$" + yr1NNNSFMo.toFixed(2)} />
            </div>

            {/* Multi-year stacked bar chart */}
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yearlyData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <XAxis dataKey="year" tickFormatter={(v) => `Yr ${v}`} tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="rent" name="Rent" stackId="a" fill="#c9a84c" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="tax" name="Property Tax" stackId="a" fill="#475569" />
                  <Bar dataKey="insurance" name="Insurance" stackId="a" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Data table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-2 text-slate-500 font-medium">Year</th>
                    <th className="text-right p-2 text-slate-500 font-medium">Rent</th>
                    <th className="text-right p-2 text-slate-500 font-medium">Property Tax</th>
                    <th className="text-right p-2 text-slate-500 font-medium">Insurance</th>
                    <th className="text-right p-2 text-slate-500 font-medium">Extra</th>
                    <th className="text-right p-2 text-slate-500 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {yearlyData.map((row) => (
                    <tr key={row.year} className="border-b border-slate-50">
                      <td className="p-2 font-medium text-slate-600">Year {row.year}</td>
                      <td className="p-2 text-right text-slate-700">{fmt(row.rent)}</td>
                      <td className="p-2 text-right text-slate-700">{fmt(row.tax)}</td>
                      <td className="p-2 text-right text-slate-700">{fmt(row.insurance)}</td>
                      <td className="p-2 text-right text-slate-700">{fmt(row.extra)}</td>
                      <td className="p-2 text-right font-semibold text-slate-800">{fmt(row.total)}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-200 bg-slate-50">
                    <td className="p-2 font-bold text-slate-800">Total</td>
                    <td className="p-2 text-right font-bold text-slate-800">{fmt(yearlyData.reduce((a, r) => a + r.rent, 0))}</td>
                    <td className="p-2 text-right font-bold text-slate-800">{fmt(yearlyData.reduce((a, r) => a + r.tax, 0))}</td>
                    <td className="p-2 text-right font-bold text-slate-800">{fmt(yearlyData.reduce((a, r) => a + r.insurance, 0))}</td>
                    <td className="p-2 text-right font-bold text-slate-800">{fmt(yearlyData.reduce((a, r) => a + r.extra, 0))}</td>
                    <td className="p-2 text-right font-bold text-[#c9a84c]">{fmt(multiYearTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </SectionWrap>

        {/* ═══ SECTION 3: Compare Scenarios ═══ */}
        <SectionWrap icon={GitCompareArrows} title="Compare Scenarios" subtitle="Side-by-side lease structure comparison" step={3} defaultOpen={false}>
          <div className="pt-6 space-y-6">
            {/* Two panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700 mb-4">Scenario A</h4>
                <div className="space-y-4">
                  <InputField label="Monthly Rent ($/SF/Mo)" value={s.scA_rent} onChange={set("scA_rent")} prefix="$" step={0.01} />
                  <InputField label="Cap Rate (%)" value={(s.scA_cap * 100).toFixed(2)} onChange={(v) => setVal("scA_cap", v / 100)} suffix="%" step={0.25} />
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                <h4 className="text-sm font-semibold text-slate-700 mb-4">Scenario B</h4>
                <div className="space-y-4">
                  <InputField label="Monthly Rent ($/SF/Mo)" value={s.scB_rent} onChange={set("scB_rent")} prefix="$" step={0.01} />
                  <InputField label="Cap Rate (%)" value={(s.scB_cap * 100).toFixed(2)} onChange={(v) => setVal("scB_cap", v / 100)} suffix="%" step={0.25} />
                </div>
              </div>
            </div>

            {/* Comparison table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-3 text-slate-500 font-medium">Metric</th>
                    <th className="text-right p-3 text-slate-500 font-medium">Scenario A</th>
                    <th className="text-right p-3 text-slate-500 font-medium">Scenario B</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Sale Price", fmt(scA.price), fmt(scB.price)],
                    ["Price / SF", fmt(scA.priceSF), fmt(scB.priceSF)],
                    ["Year 1 Base Rent", fmt(scA.annualRent), fmt(scB.annualRent)],
                    ["Year 1 Total Occupancy", fmt(scA_yearly[0]?.total), fmt(scB_yearly[0]?.total)],
                    ["5-Year Total", fmt(scA_5yr), fmt(scB_5yr)],
                  ].map(([label, a, b]) => (
                    <tr key={label} className="border-b border-slate-50">
                      <td className="p-3 text-slate-600 font-medium">{label}</td>
                      <td className="p-3 text-right text-slate-800 font-semibold">{a}</td>
                      <td className="p-3 text-right text-slate-800 font-semibold">{b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dark navy summary */}
            <div className="bg-[#0a1628] rounded-xl p-6 border border-[#c9a84c]/20">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-xs text-slate-400 mb-1">Proceeds Difference</div>
                  <div className={`text-xl font-bold ${proceedsDiff >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {proceedsDiff >= 0 ? "+" : ""}{fmtCompact(proceedsDiff)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">A vs B sale price</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-slate-400 mb-1">5-Year Cost Difference</div>
                  <div className={`text-xl font-bold ${costDiff5 <= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {costDiff5 >= 0 ? "+" : ""}{fmtCompact(costDiff5)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">A vs B occupancy cost</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-slate-400 mb-1">Net Benefit (A vs B)</div>
                  <div className={`text-xl font-bold ${netBenefit >= 0 ? "text-[#c9a84c]" : "text-red-400"}`}>
                    {netBenefit >= 0 ? "+" : ""}{fmtCompact(netBenefit)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">Proceeds minus cost delta</div>
                </div>
              </div>
            </div>
          </div>
        </SectionWrap>

        {/* ═══ SECTION 4: Stress Test ═══ */}
        <SectionWrap icon={Activity} title="Stress Test" subtitle="Rate sensitivity and downside analysis" step={4} defaultOpen={false}>
          <div className="pt-6 space-y-6">
            {/* Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">
                  Base Market Rate: <span className="text-slate-800 font-semibold">{pct1(s.baseMarketRate)}</span>
                </label>
                <input
                  type="range" min={0.02} max={0.06} step={0.005}
                  value={s.baseMarketRate}
                  onChange={(e) => setVal("baseMarketRate", parseFloat(e.target.value))}
                  className="w-full accent-[#c9a84c]"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>2.0%</span><span>6.0%</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">
                  Cap Rate Spread: <span className="text-slate-800 font-semibold">{s.capSpreadBps} bps</span>
                </label>
                <input
                  type="range" min={50} max={200} step={25}
                  value={s.capSpreadBps}
                  onChange={(e) => setVal("capSpreadBps", parseInt(e.target.value))}
                  className="w-full accent-[#c9a84c]"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>50 bps</span><span>200 bps</span>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Base Cap Rate = {pct1(s.baseMarketRate)} + {s.capSpreadBps} bps = <span className="font-semibold text-slate-700">{pct(baseCap)}</span>
            </div>

            {/* Stress table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-2 text-slate-500 font-medium">Metric</th>
                    {stressData.map((d) => (
                      <th
                        key={d.label}
                        className={`p-2 text-center font-medium ${
                          Math.abs(d.marketRate - s.baseMarketRate) < 0.001
                            ? "text-[#c9a84c] bg-[#c9a84c]/10 rounded"
                            : "text-slate-500"
                        }`}
                      >
                        {d.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Implied Cap Rate", key: "impliedCap", format: (v) => pct(v) },
                    { label: "Implied Sale Price", key: "price", format: (v) => fmtCompact(v) },
                    { label: "Price / SF", key: "priceSF", format: (v) => fmt(v) },
                    { label: "Proceeds vs Base", key: "delta", format: (v) => (v >= 0 ? "+" : "") + fmtCompact(v) },
                    { label: "Rent Yield", key: "rentYield", format: (v) => pct(v) },
                  ].map((row) => (
                    <tr key={row.label} className="border-b border-slate-50">
                      <td className="p-2 font-medium text-slate-600">{row.label}</td>
                      {stressData.map((d) => (
                        <td
                          key={d.label}
                          className={`p-2 text-center ${
                            Math.abs(d.marketRate - s.baseMarketRate) < 0.001
                              ? "font-semibold text-slate-800"
                              : "text-slate-600"
                          }`}
                        >
                          {row.format(d[row.key])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Line chart */}
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stressData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} label={{ value: "Market Rate", position: "insideBottom", offset: -2, fontSize: 11 }} />
                  <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <ReferenceLine x={pct1(s.baseMarketRate)} stroke="#c9a84c" strokeDasharray="4 4" label={{ value: "Base", fill: "#c9a84c", fontSize: 10 }} />
                  <Line type="monotone" dataKey="price" name="Sale Price" stroke="#c9a84c" strokeWidth={2} dot={{ r: 4, fill: "#c9a84c" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </SectionWrap>

        {/* ═══ PDF Section ═══ */}
        <LeasebackPdfSection calcData={pdfData} />
      </div>
    </div>
  );
}

/* ── Badge sub-component ── */
function Badge({ label, value, gold = false }) {
  return (
    <div
      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
        gold
          ? "bg-[#c9a84c]/15 border-[#c9a84c]/30 text-[#c9a84c]"
          : "bg-white/5 border-slate-700 text-slate-300"
      }`}
    >
      <span className="text-slate-500 mr-1.5">{label}</span>
      {value}
    </div>
  );
}
