import React, { useState, useRef } from "react";

export function CurrencyInputField({ label, value, onChange, isDefault = false, readOnly = false, prefix = "$" }) {
  const [focused, setFocused] = useState(false);
  const [localVal, setLocalVal] = useState("");

  const displayValue = focused
    ? localVal
    : value !== "" && value !== null && value !== undefined
      ? Number(value).toLocaleString("en-US")
      : "";

  return (
    <div>
      {label && <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>}
      <div className="flex">
        <span className="flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-sm text-slate-500">
          {prefix}
        </span>
        <input
          type="text"
          readOnly={readOnly}
          value={displayValue}
          className={`w-full px-3 py-2.5 border border-slate-200 rounded-r-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] ${
            readOnly ? "bg-slate-50 cursor-default" : "bg-white"
          } ${isDefault ? "text-slate-300" : "text-slate-800"}`}
          onFocus={() => {
            if (readOnly) return;
            setFocused(true);
            setLocalVal(value?.toString() || "");
          }}
          onBlur={() => {
            setFocused(false);
            const num = parseFloat(localVal.replace(/,/g, ""));
            if (!isNaN(num)) onChange(num);
          }}
          onChange={(e) => setLocalVal(e.target.value)}
        />
      </div>
    </div>
  );
}

export default function InputField({
  label, value, onChange, suffix = "", prefix = "", isDefault = false, readOnly = false, type = "number",
  min, max, step,
}) {
  const [focused, setFocused] = useState(false);
  const [localVal, setLocalVal] = useState("");

  const displayValue = focused ? localVal : (value?.toString() || "");

  return (
    <div>
      {label && <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>}
      <div className="flex">
        {prefix && (
          <span className="flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-sm text-slate-500">
            {prefix}
          </span>
        )}
        <input
          type={readOnly ? "text" : type}
          readOnly={readOnly}
          value={displayValue}
          min={min}
          max={max}
          step={step}
          className={`w-full px-3 py-2.5 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] ${
            prefix ? "" : "rounded-l-lg"
          } ${suffix ? "" : "rounded-r-lg"} ${
            readOnly ? "bg-slate-50 cursor-default" : "bg-white"
          } ${isDefault ? "text-slate-300" : "text-slate-800"}`}
          onFocus={() => {
            if (readOnly) return;
            setFocused(true);
            setLocalVal(value?.toString() || "");
          }}
          onBlur={() => {
            setFocused(false);
            const num = parseFloat(localVal);
            if (!isNaN(num)) onChange(num);
          }}
          onChange={(e) => setLocalVal(e.target.value)}
        />
        {suffix && (
          <span className="flex items-center px-3 bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg text-sm text-slate-500">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
