import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function DemoOverlay({ steps, onClose }) {
  const [current, setCurrent] = useState(0);
  const step = steps[current];
  const progress = ((current + 1) / steps.length) * 100;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg"
      >
        <div className="bg-[#0a1628] border border-[#c9a84c]/20 rounded-2xl shadow-2xl overflow-hidden">
          <div className="h-1 bg-slate-700">
            <div
              className="h-full bg-[#c9a84c] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#c9a84c]">
                  Step {current + 1} of {steps.length}
                </span>
                {step.section && (
                  <span className="text-xs text-slate-500 px-2 py-0.5 bg-slate-800 rounded-full">
                    {step.section}
                  </span>
                )}
              </div>
              <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors bg-transparent border-0 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <h4 className="text-white font-semibold text-sm mb-1 m-0">{step.title}</h4>
            <p className="text-slate-400 text-xs leading-relaxed m-0">{step.description}</p>
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => setCurrent(Math.max(0, current - 1))}
                disabled={current === 0}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white disabled:opacity-30 bg-transparent border-0 cursor-pointer disabled:cursor-default transition-colors"
              >
                <ChevronLeft className="w-3 h-3" /> Back
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="text-xs text-slate-500 hover:text-slate-300 bg-transparent border-0 cursor-pointer transition-colors"
                >
                  Skip
                </button>
                {current < steps.length - 1 ? (
                  <button
                    onClick={() => setCurrent(current + 1)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#0a1628] bg-[#c9a84c] px-4 py-1.5 rounded-lg hover:bg-[#d4b85c] border-0 cursor-pointer transition-colors"
                  >
                    Next <ChevronRight className="w-3 h-3" />
                  </button>
                ) : (
                  <button
                    onClick={onClose}
                    className="text-xs font-semibold text-[#0a1628] bg-[#c9a84c] px-4 py-1.5 rounded-lg hover:bg-[#d4b85c] border-0 cursor-pointer transition-colors"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
