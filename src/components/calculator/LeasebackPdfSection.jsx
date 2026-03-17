import React, { useState } from "react";
import { FileDown, CheckCircle, Loader2 } from "lucide-react";
import { fmt, fmtCompact } from "@/utils/format";
import { db } from "@/api/db";
import jsPDF from "jspdf";

export default function LeasebackPdfSection({ calcData }) {
  const [form, setForm] = useState({ fullName: "", phone: "", email: "", propertyAddress: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | done

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus("loading");

    try {
      await db.leads.create({
        full_name: form.fullName,
        phone: form.phone,
        email: form.email,
        property_address: form.propertyAddress,
        calculator: "sale_leaseback",
        sale_price: calcData.impliedSalePrice,
        noi: calcData.noi,
      });
    } catch {}

    generatePdf();
    setStatus("done");
    setTimeout(() => setStatus("idle"), 3000);
  };

  const generatePdf = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter" });
    const w = doc.internal.pageSize.getWidth();
    const margin = 40;
    let y = 0;

    // --- Page 1 ---
    // Navy header
    doc.setFillColor(10, 22, 40);
    doc.rect(0, 0, w, 100, "F");
    doc.setTextColor(201, 168, 76);
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("KCRE.AI Sale Leaseback Analysis", margin, 45);
    doc.setFontSize(10);
    doc.setTextColor(180, 180, 200);
    doc.text(`Prepared for ${form.fullName}  |  ${new Date().toLocaleDateString()}`, margin, 68);
    if (form.propertyAddress) {
      doc.text(`Property: ${form.propertyAddress}`, margin, 84);
    }

    y = 120;

    // Sale Price Calculator Results
    doc.setTextColor(10, 22, 40);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Sale Price Calculator", margin, y);
    y += 24;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const spRows = [
      ["Property Size", fmt(calcData.propertySF, "number") + " SF"],
      ["Monthly Rent / SF", "$" + calcData.monthlyRentPerSF.toFixed(2)],
      ["Cap Rate", (calcData.capRate * 100).toFixed(2) + "%"],
      ["Annual Rent", fmt(calcData.annualRent)],
      ["NOI", fmt(calcData.noi)],
      ["Implied Sale Price", fmt(calcData.impliedSalePrice)],
      ["Price / SF", fmt(calcData.pricePerSF)],
    ];
    spRows.forEach(([label, val]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, margin, y);
      doc.setTextColor(10, 22, 40);
      doc.setFont("helvetica", "bold");
      doc.text(val, margin + 200, y);
      doc.setFont("helvetica", "normal");
      y += 18;
    });

    y += 16;

    // Year 1 Occupancy Breakdown
    doc.setTextColor(10, 22, 40);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Year 1 Occupancy Cost Breakdown", margin, y);
    y += 24;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const occRows = [
      ["Base Rent", fmt(calcData.annualRent)],
      ["Property Tax", fmt(calcData.year1Tax)],
      ["Insurance", fmt(calcData.annualInsurance)],
      ["Extra Expenses", fmt(calcData.year1Extra)],
      ["Total Year 1", fmt(calcData.year1Total)],
      ["Monthly Cost", fmt(calcData.year1Monthly)],
    ];
    occRows.forEach(([label, val]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, margin, y);
      doc.setTextColor(10, 22, 40);
      doc.setFont("helvetica", "bold");
      doc.text(val, margin + 200, y);
      doc.setFont("helvetica", "normal");
      y += 18;
    });

    y += 16;

    // Multi-year totals
    doc.setTextColor(10, 22, 40);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Multi-Year Occupancy Totals", margin, y);
    y += 24;

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(100, 100, 100);
    doc.text("Year", margin, y);
    doc.text("Rent", margin + 60, y);
    doc.text("Tax", margin + 160, y);
    doc.text("Insurance", margin + 250, y);
    doc.text("Total", margin + 360, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(10, 22, 40);

    (calcData.yearlyData || []).forEach((row) => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }
      doc.text(String(row.year), margin, y);
      doc.text(fmt(row.rent), margin + 60, y);
      doc.text(fmt(row.tax), margin + 160, y);
      doc.text(fmt(row.insurance), margin + 250, y);
      doc.text(fmt(row.total), margin + 360, y);
      y += 14;
    });

    // --- Page 2 ---
    doc.addPage();
    y = 50;

    // Scenario Comparison
    doc.setTextColor(10, 22, 40);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Scenario Comparison", margin, y);
    y += 24;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const scRows = [
      ["", "Scenario A", "Scenario B"],
      ["Monthly Rent/SF", "$" + calcData.scA_rent.toFixed(2), "$" + calcData.scB_rent.toFixed(2)],
      ["Cap Rate", (calcData.scA_cap * 100).toFixed(2) + "%", (calcData.scB_cap * 100).toFixed(2) + "%"],
      ["Sale Price", fmt(calcData.scA_price), fmt(calcData.scB_price)],
      ["Price/SF", fmt(calcData.scA_priceSF), fmt(calcData.scB_priceSF)],
    ];
    scRows.forEach(([label, a, b]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, margin, y);
      doc.setTextColor(10, 22, 40);
      doc.setFont("helvetica", "bold");
      doc.text(a || "", margin + 160, y);
      doc.text(b || "", margin + 320, y);
      doc.setFont("helvetica", "normal");
      y += 18;
    });

    y += 20;

    // Key Assumptions
    doc.setTextColor(10, 22, 40);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Key Assumptions", margin, y);
    y += 24;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const assumptions = [
      ["Management Fee", (calcData.mgmtFeePct * 100).toFixed(1) + "%"],
      ["Lease Term", calcData.leaseTerm + " years"],
      ["Rent Escalation", (calcData.rentEsc * 100).toFixed(1) + "% / yr"],
      ["Property Tax Rate", (calcData.propTaxRate * 100).toFixed(3) + "%"],
      ["Tax Escalation", (calcData.propTaxEsc * 100).toFixed(1) + "% / yr"],
      ["Insurance Escalation", (calcData.insuranceEsc * 100).toFixed(1) + "% / yr"],
    ];
    assumptions.forEach(([label, val]) => {
      doc.setTextColor(100, 100, 100);
      doc.text(label, margin, y);
      doc.setTextColor(10, 22, 40);
      doc.text(val, margin + 200, y);
      y += 18;
    });

    // Footer disclaimer
    y = doc.internal.pageSize.getHeight() - 60;
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(
      "Disclaimer: This report is for informational purposes only and does not constitute financial, legal, or investment advice.",
      margin,
      y,
      { maxWidth: w - margin * 2 }
    );
    doc.text(
      "KCRE.AI makes no guarantees regarding the accuracy of estimates. Consult a qualified professional before making decisions.",
      margin,
      y + 12,
      { maxWidth: w - margin * 2 }
    );

    doc.save("KCRE_Sale_Leaseback_Analysis.pdf");
  };

  const inputCls = (field) =>
    `w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] bg-white ${
      errors[field] ? "border-red-300" : "border-slate-200"
    }`;

  return (
    <div className="mt-8">
      <div className="bg-[#0a1628] rounded-2xl border border-[#c9a84c]/20 p-7">
        <div className="flex items-center gap-3 mb-5">
          <FileDown className="w-5 h-5 text-[#c9a84c]" />
          <h3 className="text-lg font-semibold text-white m-0">Download PDF Report</h3>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          Enter your details to generate a professional sale leaseback analysis report.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Full Name *</label>
              <input className={inputCls("fullName")} value={form.fullName} onChange={set("fullName")} placeholder="John Smith" />
              {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Phone *</label>
              <input className={inputCls("phone")} value={form.phone} onChange={set("phone")} placeholder="(555) 123-4567" />
              {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email *</label>
              <input className={inputCls("email")} value={form.email} onChange={set("email")} type="email" placeholder="john@company.com" />
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Property Address</label>
              <input className={inputCls("propertyAddress")} value={form.propertyAddress} onChange={set("propertyAddress")} placeholder="123 Main St, City, ST" />
            </div>
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="flex items-center gap-2 px-6 py-3 bg-[#c9a84c] text-[#0a1628] font-semibold text-sm rounded-xl hover:bg-[#d4b85c] transition-colors border-0 cursor-pointer disabled:opacity-60"
          >
            {status === "loading" && <Loader2 className="w-4 h-4 animate-spin" />}
            {status === "done" && <CheckCircle className="w-4 h-4" />}
            {status === "done" ? "Downloaded!" : "Generate & Download PDF"}
          </button>
        </form>
      </div>
    </div>
  );
}
