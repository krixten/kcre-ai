import React, { useState } from "react";
import { Building2, ChevronDown } from "lucide-react";
import SectionWrap from "@/components/ui/SectionWrap";
import InputField, { CurrencyInputField } from "@/components/calculator/InputField";

const STATE_TAX_RATES = {
  AL: 0.05, AK: 0, AZ: 0.025, AR: 0.044, CA: 0.133, CO: 0.044, CT: 0.0699,
  DE: 0.066, DC: 0.1075, FL: 0, GA: 0.0549, HI: 0.11, ID: 0.058, IL: 0.0495,
  IN: 0.0305, IA: 0.06, KS: 0.057, KY: 0.04, LA: 0.0425, ME: 0.0715,
  MD: 0.0575, MA: 0.09, MI: 0.0425, MN: 0.0985, MS: 0.05, MO: 0.048,
  MT: 0.059, NE: 0.0664, NV: 0, NH: 0.05, NJ: 0.1075, NM: 0.059,
  NY: 0.109, NC: 0.0475, ND: 0.029, OH: 0.0399, OK: 0.0475, OR: 0.099,
  PA: 0.0307, RI: 0.0599, SC: 0.065, SD: 0, TN: 0, TX: 0, UT: 0.0465,
  VT: 0.0875, VA: 0.0575, WA: 0, WV: 0.0512, WI: 0.0765, WY: 0,
};

const STATE_NAMES = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota",
  MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

function SubGroup({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer border-0"
      >
        <span className="text-sm font-medium text-slate-700">{title}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>}
    </div>
  );
}

export { STATE_TAX_RATES };

export default function CurrentPropertySection({ inputs, setInputs, defaults }) {
  const update = (key) => (val) => setInputs((prev) => ({ ...prev, [key]: val }));

  const isDefault = (key) => inputs[key] === defaults[key];

  const handleStateChange = (e) => {
    const st = e.target.value;
    const rate = STATE_TAX_RATES[st] ?? 0;
    setInputs((prev) => ({ ...prev, state: st, customStateTaxRate: rate }));
  };

  return (
    <SectionWrap icon={Building2} title="Current Property" subtitle="Enter your current property details" step={1}>
      <div className="space-y-4 mt-5">
        {/* Market Value & Loan */}
        <SubGroup title="Market Value & Loan">
          <CurrencyInputField
            label="Estimated Market Value"
            value={inputs.estimatedMarketValue}
            onChange={update("estimatedMarketValue")}
            isDefault={isDefault("estimatedMarketValue")}
          />
          <CurrencyInputField
            label="Outstanding Loan Balance"
            value={inputs.outstandingLoanBalance}
            onChange={update("outstandingLoanBalance")}
            isDefault={isDefault("outstandingLoanBalance")}
          />
          <InputField
            label="Selling Costs %"
            value={(inputs.sellingCostPct * 100).toFixed(1)}
            onChange={(v) => update("sellingCostPct")(v / 100)}
            suffix="%"
            isDefault={isDefault("sellingCostPct")}
            step={0.1}
          />
        </SubGroup>

        {/* Tax Basis */}
        <SubGroup title="Tax Basis">
          <CurrencyInputField
            label="Original Purchase Price"
            value={inputs.originalPurchasePrice}
            onChange={update("originalPurchasePrice")}
            isDefault={isDefault("originalPurchasePrice")}
          />
          <InputField
            label="Year Purchased"
            value={inputs.yearBought}
            onChange={update("yearBought")}
            isDefault={isDefault("yearBought")}
            step={1}
          />
          <InputField
            label="Improvement %"
            value={(inputs.improvementPct * 100).toFixed(0)}
            onChange={(v) => update("improvementPct")(v / 100)}
            suffix="%"
            isDefault={isDefault("improvementPct")}
            step={1}
          />
          <InputField
            label="Interest Rate"
            value={(inputs.interestRate * 100).toFixed(1)}
            onChange={(v) => update("interestRate")(v / 100)}
            suffix="%"
            isDefault={isDefault("interestRate")}
            step={0.1}
          />
          <InputField
            label="Amortization Years"
            value={inputs.amortizationYears}
            onChange={update("amortizationYears")}
            isDefault={isDefault("amortizationYears")}
            suffix="yrs"
            step={1}
          />
        </SubGroup>

        {/* State Tax */}
        <SubGroup title="State Tax">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">State</label>
            <select
              value={inputs.state}
              onChange={handleStateChange}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] text-slate-800"
            >
              {Object.entries(STATE_NAMES).map(([abbr, name]) => (
                <option key={abbr} value={abbr}>
                  {name} ({abbr})
                </option>
              ))}
            </select>
          </div>
          <InputField
            label="State Capital Gains Rate"
            value={(inputs.customStateTaxRate * 100).toFixed(1)}
            onChange={(v) => update("customStateTaxRate")(v / 100)}
            suffix="%"
            isDefault={false}
            step={0.1}
          />
        </SubGroup>

        {/* Income & Operating */}
        <SubGroup title="Income & Operating">
          <CurrencyInputField
            label="Gross Annual Income"
            value={inputs.grossAnnualIncome}
            onChange={update("grossAnnualIncome")}
            isDefault={isDefault("grossAnnualIncome")}
          />
          <InputField
            label="Vacancy Rate"
            value={(inputs.vacancyPct * 100).toFixed(1)}
            onChange={(v) => update("vacancyPct")(v / 100)}
            suffix="%"
            isDefault={isDefault("vacancyPct")}
            step={0.1}
          />
          <CurrencyInputField
            label="Annual Operating Expenses"
            value={inputs.annualExpenses}
            onChange={update("annualExpenses")}
            isDefault={isDefault("annualExpenses")}
          />
        </SubGroup>
      </div>
    </SectionWrap>
  );
}
