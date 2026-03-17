import React from "react";
import {
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import SectionWrap from "@/components/ui/SectionWrap";
import { fmtCompact, fmt } from "@/utils/format";
import { BarChart3 } from "lucide-react";

const PIE_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e"];

export default function TaxBreakdownChart({ calc }) {
  const {
    depreciationRecaptureTax,
    ltCapGainsTax,
    stateTax,
    equityAvailableWithoutExchange,
    netProceedsToExchange,
    totalTaxLiability,
  } = calc;

  const pieData = [
    { name: "Depreciation Recapture", value: Math.max(0, depreciationRecaptureTax) },
    { name: "LT Capital Gains", value: Math.max(0, ltCapGainsTax) },
    { name: "State Tax", value: Math.max(0, stateTax) },
    { name: "Net Equity", value: Math.max(0, equityAvailableWithoutExchange) },
  ];

  const barData = [
    {
      name: "Without Exchange",
      "Tax Liability": Math.max(0, totalTaxLiability),
      "Net Equity": Math.max(0, equityAvailableWithoutExchange),
    },
    {
      name: "With 1031 Exchange",
      "Tax Liability": 0,
      "Net Equity": Math.max(0, netProceedsToExchange),
    },
  ];

  const customTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3">
        {payload.map((p, i) => (
          <div key={i} className="text-xs">
            <span className="font-medium" style={{ color: p.color }}>{p.name}: </span>
            <span className="text-slate-700">{fmt(p.value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <SectionWrap icon={BarChart3} title="Tax Breakdown Visualization" subtitle="See where your proceeds go" step={3}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-5">
        {/* Pie Chart */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 mb-4 text-center">
            Where Proceeds Go Without Exchange
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={true}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip content={customTooltip} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-slate-600">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: PIE_COLORS[i] }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div>
          <h4 className="text-sm font-semibold text-slate-800 mb-4 text-center">
            Equity Comparison
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => fmtCompact(v)} tick={{ fontSize: 11 }} />
              <Tooltip content={customTooltip} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Tax Liability" stackId="a" fill="#ef4444" />
              <Bar dataKey="Net Equity" stackId="a" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SectionWrap>
  );
}
