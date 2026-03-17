import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function SectionWrap({ icon: Icon, title, subtitle, children, defaultOpen = true, step }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-7 py-5 bg-white hover:bg-slate-50/50 transition-colors cursor-pointer border-0"
      >
        <div className="flex items-center gap-4">
          {step && (
            <div className="w-8 h-8 rounded-full bg-[#0a1628] flex items-center justify-center text-[#c9a84c] text-sm font-bold shrink-0">
              {step}
            </div>
          )}
          {Icon && !step && (
            <div className="w-10 h-10 rounded-xl bg-[#0a1628] flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-[#c9a84c]" />
            </div>
          )}
          <div className="text-left">
            <h3 className="text-base font-semibold text-slate-800 m-0">{title}</h3>
            {subtitle && <p className="text-xs text-slate-400 mt-0.5 m-0">{subtitle}</p>}
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-7 pb-7 border-t border-slate-50">
          {children}
        </div>
      )}
    </div>
  );
}
