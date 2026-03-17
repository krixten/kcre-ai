import React, { useState } from "react";
import { FileDown, CheckCircle } from "lucide-react";
import SectionWrap from "@/components/ui/SectionWrap";
import { fmt } from "@/utils/format";
import { db } from "@/api/db";
import jsPDF from "jspdf";

export default function PdfSummarySection({ inputs, calc, replMetrics }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Save lead
    try {
      db.leads.create({
        full_name: form.name,
        phone: form.phone,
        email: form.email,
        property_address: form.address,
        source: "1031_calculator",
        estimated_value: inputs.estimatedMarketValue,
        tax_liability: calc.totalTaxLiability,
      });
    } catch (err) {
      console.error("Failed to save lead:", err);
    }

    generatePDF();
    setSubmitted(true);
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const w = doc.internal.pageSize.getWidth();
    let y = 0;

    // Navy header bar
    doc.setFillColor(10, 22, 40);
    doc.rect(0, 0, w, 35, "F");
    doc.setTextColor(201, 168, 76);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("1031 Exchange Analysis", 14, 16);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(180, 180, 190);
    doc.text("Prepared by KCRE.AI", 14, 24);
    doc.text(new Date().toLocaleDateString(), 14, 30);

    // Contact info
    y = 45;
    doc.setTextColor(60, 60, 70);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Prepared For:", 14, y);
    doc.setFont("helvetica", "normal");
    doc.text(`${form.name}  |  ${form.phone}  |  ${form.email}`, 14, y + 6);
    if (form.address) doc.text(`Property: ${form.address}`, 14, y + 12);

    // Current Property Snapshot
    y = form.address ? 70 : 64;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(10, 22, 40);
    doc.text("Current Property Snapshot", 14, y);
    y += 8;

    const rows = [
      ["Estimated Market Value", fmt(inputs.estimatedMarketValue)],
      ["Outstanding Loan", fmt(inputs.outstandingLoanBalance)],
      ["Net Equity", fmt(calc.netEquity)],
      ["Selling Costs", fmt(calc.sellingCosts)],
      ["Net Proceeds to Exchange", fmt(calc.netProceedsToExchange)],
      ["Net Operating Income", fmt(calc.noi)],
      ["Cap Rate", fmt(calc.capRate, "pct")],
    ];

    doc.setFontSize(9);
    rows.forEach(([label, val]) => {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 90);
      doc.text(label, 16, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(40, 40, 50);
      doc.text(val, w - 16, y, { align: "right" });
      y += 6;
    });

    // Tax Consequence comparison
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(10, 22, 40);
    doc.text("Tax Consequence: Taxable Sale vs 1031 Exchange", 14, y);
    y += 8;

    const taxRows = [
      ["Depreciation Recapture Tax", fmt(calc.depreciationRecaptureTax), fmt(0)],
      ["LT Capital Gains Tax", fmt(calc.ltCapGainsTax), fmt(0)],
      ["State Tax", fmt(calc.stateTax), fmt(0)],
      ["Total Tax Liability", fmt(calc.totalTaxLiability), fmt(0)],
      ["Equity Available", fmt(calc.equityAvailableWithoutExchange), fmt(calc.netProceedsToExchange)],
    ];

    // Column headers
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(120, 120, 130);
    doc.text("", 16, y);
    doc.text("Taxable Sale", w / 2 + 10, y, { align: "center" });
    doc.text("1031 Exchange", w - 30, y, { align: "center" });
    y += 6;

    doc.setFontSize(9);
    taxRows.forEach(([label, taxable, exchange], i) => {
      const isTotal = i === 3;
      if (isTotal) {
        doc.setFillColor(220, 240, 220);
        doc.rect(14, y - 4, w - 28, 7, "F");
      }
      doc.setFont("helvetica", isTotal ? "bold" : "normal");
      doc.setTextColor(80, 80, 90);
      doc.text(label, 16, y);
      doc.setTextColor(180, 60, 60);
      doc.text(taxable, w / 2 + 10, y, { align: "center" });
      doc.setTextColor(40, 140, 60);
      doc.text(exchange, w - 30, y, { align: "center" });
      y += 7;
    });

    // Green highlight: Total Tax Deferred
    y += 4;
    doc.setFillColor(40, 140, 60);
    doc.roundedRect(14, y - 4, w - 28, 12, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`Total Tax Deferred: ${fmt(calc.totalTaxLiability)}`, w / 2, y + 3, { align: "center" });

    // Replacement Property Analysis
    if (replMetrics) {
      y += 20;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(10, 22, 40);
      doc.text("Replacement Property Analysis", 14, y);
      y += 8;

      const replRows = [
        ["Property Value", fmt(replMetrics.propertyValue)],
        ["Equity Deployed", fmt(replMetrics.equity)],
        ["Loan Balance", fmt(replMetrics.loanBalance)],
        ["LTV", fmt(replMetrics.ltv, "pct")],
        ["Annual NOI", fmt(replMetrics.noi)],
        ["Annual Debt Service", fmt(replMetrics.annualDebtService)],
        ["Annual Cash Flow", fmt(replMetrics.cashFlowAfterDebt)],
        ["Cash-on-Cash Return", fmt(replMetrics.cashOnCash, "pct")],
      ];

      doc.setFontSize(9);
      replRows.forEach(([label, val]) => {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(80, 80, 90);
        doc.text(label, 16, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(40, 40, 50);
        doc.text(val, w - 16, y, { align: "right" });
        y += 6;
      });
    }

    // Footer disclaimer
    y = doc.internal.pageSize.getHeight() - 20;
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 160);
    doc.text(
      "Disclaimer: This analysis is for informational purposes only and does not constitute tax, legal, or financial advice.",
      14,
      y,
      { maxWidth: w - 28 }
    );
    doc.text(
      "Consult qualified professionals before making any real estate or tax decisions. KCRE.AI makes no warranties regarding accuracy.",
      14,
      y + 4,
      { maxWidth: w - 28 }
    );

    doc.save("1031-Exchange-Analysis.pdf");
  };

  if (submitted) {
    return (
      <SectionWrap icon={FileDown} title="Download Your Analysis" subtitle="PDF summary report" step={6}>
        <div className="mt-5 text-center py-12">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">PDF Downloaded Successfully!</h3>
          <p className="text-sm text-slate-500 mb-4">Check your downloads folder for the report.</p>
          <button
            onClick={() => { generatePDF(); }}
            className="px-6 py-2.5 bg-[#c9a84c] text-[#0a1628] text-sm font-semibold rounded-lg hover:bg-[#d4b85c] transition-colors border-0 cursor-pointer"
          >
            Download Again
          </button>
        </div>
      </SectionWrap>
    );
  }

  return (
    <SectionWrap icon={FileDown} title="Download Your Analysis" subtitle="Enter your details to receive a PDF summary" step={6}>
      <form onSubmit={handleSubmit} className="mt-5 max-w-xl mx-auto space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Full Name *</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className={`w-full px-3 py-2.5 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] ${
              errors.name ? "border-red-300" : "border-slate-200"
            }`}
            placeholder="John Smith"
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Phone *</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            className={`w-full px-3 py-2.5 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] ${
              errors.phone ? "border-red-300" : "border-slate-200"
            }`}
            placeholder="(555) 123-4567"
          />
          {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Email *</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className={`w-full px-3 py-2.5 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] ${
              errors.email ? "border-red-300" : "border-slate-200"
            }`}
            placeholder="john@example.com"
          />
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">Property Address (optional)</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c]"
            placeholder="123 Main St, Los Angeles, CA"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 bg-[#c9a84c] text-[#0a1628] font-semibold rounded-lg hover:bg-[#d4b85c] transition-colors border-0 cursor-pointer text-sm"
        >
          Generate &amp; Download PDF
        </button>
      </form>
    </SectionWrap>
  );
}
