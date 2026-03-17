import React, { useState } from "react";
import { FileDown, CheckCircle, User, Phone, Mail, Building2 } from "lucide-react";
import { jsPDF } from "jspdf";
import { db } from "@/api/db";
import { fmt } from "@/utils/format";

export default function EffectiveRentPdf({ inputs, calc }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", company: "" });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});

    db.leads.create({
      name: form.name,
      phone: form.phone,
      email: form.email,
      company: form.company,
      calculator: "effective-rent",
      address: inputs.address,
      effective_rent: calc.effectiveRentPSFMo?.toFixed(2),
      total_savings: calc.savings?.toFixed(0),
    });

    generatePdf();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  const generatePdf = () => {
    const doc = new jsPDF("p", "pt", "letter");
    const W = 612;
    const margin = 50;
    const cw = W - margin * 2;
    let y = 0;

    const navy = [10, 22, 40];
    const gold = [201, 168, 76];
    const white = [255, 255, 255];
    const gray = [120, 130, 150];
    const darkText = [30, 40, 60];
    const green = [16, 185, 129];

    // --- PAGE 1 ---
    // Header
    doc.setFillColor(...navy);
    doc.rect(0, 0, W, 80, "F");
    doc.setFontSize(22);
    doc.setTextColor(...white);
    doc.text("Effective Rent Analysis", margin, 45);
    doc.setFontSize(9);
    doc.setTextColor(...gold);
    doc.text("KCRE.AI  |  Commercial Real Estate Intelligence", margin, 65);
    if (inputs.address) {
      doc.setTextColor(...gray);
      doc.text(inputs.address, W - margin, 65, { align: "right" });
    }
    y = 105;

    // Section helper
    const sectionTitle = (title) => {
      doc.setFillColor(245, 245, 242);
      doc.rect(margin, y, cw, 24, "F");
      doc.setFontSize(10);
      doc.setFont(undefined, "bold");
      doc.setTextColor(...navy);
      doc.text(title, margin + 10, y + 16);
      y += 36;
    };

    const row = (label, value, opts = {}) => {
      if (opts.highlight) {
        doc.setFillColor(...navy);
        doc.rect(margin, y - 2, cw, 20, "F");
        doc.setTextColor(...gold);
      } else {
        doc.setTextColor(...(opts.green ? green : darkText));
      }
      doc.setFontSize(9);
      doc.setFont(undefined, opts.bold ? "bold" : "normal");
      doc.text(label, margin + 10, y + 12);
      doc.text(value, W - margin - 10, y + 12, { align: "right" });
      y += 20;
    };

    // Lease Parameters
    sectionTitle("LEASE PARAMETERS");
    row("Rentable Square Footage", inputs.squareFootage.toLocaleString() + " SF");
    row("Lease Term", inputs.leaseTerm + " months");
    row("Asking Base Rent", "$" + inputs.askingRentPSFMo.toFixed(2) + " /SF/Mo");
    row("Annual Escalation", (inputs.annualEscalation * 100).toFixed(1) + "%");
    y += 10;

    // Concessions & Credits
    sectionTitle("CONCESSIONS & CREDITS");
    row("Free Rent Period", inputs.freeRentMonths + " months");
    row("Free Rent Value", fmt(calc.freeRentValue), { green: true });
    row("TI Allowance", "$" + inputs.tiAllowancePSF.toFixed(2) + " /SF");
    row("TI Allowance Total", fmt(calc.tiTotal), { green: true });
    row("Construction Cost", "$" + inputs.constructionCostPSF.toFixed(2) + " /SF");
    row("Construction Deposit", fmt(inputs.constructionDeposit));
    y += 10;

    // Total Deal Value Breakdown
    sectionTitle("TOTAL DEAL VALUE BREAKDOWN");
    row("Total Base Rent", fmt(calc.totalBaseRent), { bold: true });
    row("Construction Costs", fmt(calc.constructionTotal));
    row("Free Rent Credit", fmt(-calc.freeRentValue), { green: true });
    row("TI Allowance Credit", fmt(-calc.tiTotal), { green: true });
    y += 4;
    row("NET TOTAL OBLIGATION", fmt(calc.netTotalObligation), { highlight: true, bold: true });
    y += 10;

    // Footer page 1
    doc.setFontSize(7);
    doc.setTextColor(...gray);
    doc.text("Page 1 of 2", W / 2, 760, { align: "center" });

    // --- PAGE 2 ---
    doc.addPage();
    y = 0;
    doc.setFillColor(...navy);
    doc.rect(0, 0, W, 50, "F");
    doc.setFontSize(14);
    doc.setTextColor(...white);
    doc.text("Effective Rent Summary", margin, 33);
    y = 75;

    // Summary metrics
    sectionTitle("EFFECTIVE RENT COMPARISON");
    row("Asking Rent", "$" + inputs.askingRentPSFMo.toFixed(2) + " /SF/Mo");
    row("Effective Rent", "$" + calc.effectiveRentPSFMo.toFixed(2) + " /SF/Mo", { bold: true });
    row("Effective Rent (Annual)", "$" + (calc.effectiveRentPSFMo * 12).toFixed(2) + " /SF/Yr");
    row("Total Savings", fmt(calc.savings), { green: true, bold: true });
    row("Savings %", (calc.savingsPct * 100).toFixed(1) + "%", { green: true });
    y += 10;

    // Year-by-year schedule
    sectionTitle("YEAR-BY-YEAR RENT SCHEDULE");

    // Table header
    doc.setFillColor(230, 230, 225);
    doc.rect(margin, y - 2, cw, 18, "F");
    doc.setFontSize(8);
    doc.setFont(undefined, "bold");
    doc.setTextColor(...navy);
    const cols = [margin + 10, margin + 80, margin + 200, margin + 320, margin + 420];
    doc.text("Year", cols[0], y + 11);
    doc.text("Base Rent", cols[1], y + 11);
    doc.text("Credits Applied", cols[2], y + 11);
    doc.text("Net Rent", cols[3], y + 11);
    doc.text("Cumulative", cols[4], y + 11);
    y += 22;

    doc.setFont(undefined, "normal");
    let cumulative = 0;
    calc.yearlyData.forEach((yr) => {
      cumulative += yr.netRent;
      doc.setFontSize(8);
      doc.setTextColor(...darkText);
      doc.text("Year " + yr.year, cols[0], y + 11);
      doc.text(fmt(yr.baseRent), cols[1], y + 11);
      doc.setTextColor(...green);
      doc.text(fmt(-yr.credits), cols[2], y + 11);
      doc.setTextColor(...darkText);
      doc.text(fmt(yr.netRent), cols[3], y + 11);
      doc.text(fmt(cumulative), cols[4], y + 11);
      y += 18;
    });

    // Totals row
    y += 4;
    doc.setFillColor(245, 245, 242);
    doc.rect(margin, y - 2, cw, 20, "F");
    doc.setFont(undefined, "bold");
    doc.setTextColor(...navy);
    doc.text("TOTAL", cols[0], y + 12);
    doc.text(fmt(calc.totalBaseRent), cols[1], y + 12);
    doc.setTextColor(...green);
    doc.text(fmt(-(calc.freeRentValue + calc.tiTotal)), cols[2], y + 12);
    doc.setTextColor(...navy);
    doc.text(fmt(calc.netTotalObligation), cols[3], y + 12);
    y += 30;

    // Disclaimer
    doc.setFontSize(7);
    doc.setTextColor(...gray);
    const disclaimer =
      "This analysis is for informational purposes only and does not constitute financial, legal, or tax advice. " +
      "Actual lease terms may vary. Consult with a qualified commercial real estate professional before making any decisions. " +
      "Generated by KCRE.AI - Commercial Real Estate Intelligence.";
    doc.text(disclaimer, margin, 730, { maxWidth: cw });
    doc.text("Page 2 of 2", W / 2, 760, { align: "center" });

    doc.save("KCRE_Effective_Rent_Analysis.pdf");
  };

  const fieldClass = (name) =>
    `w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/30 focus:border-[#c9a84c] bg-white ${
      errors[name] ? "border-red-300" : "border-slate-200"
    } text-slate-800`;

  return (
    <div className="bg-[#0a1628] rounded-2xl overflow-hidden border border-[#c9a84c]/20">
      {/* Header */}
      <div className="px-7 py-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#c9a84c]/10 flex items-center justify-center">
            <FileDown className="w-5 h-5 text-[#c9a84c]" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white m-0">Download Your Effective Rent Analysis</h3>
            <p className="text-xs text-slate-400 m-0 mt-0.5">Get a professional PDF report of your analysis</p>
          </div>
        </div>
      </div>

      <div className="px-7 py-6">
        {submitted ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <p className="text-white font-semibold mb-1 m-0">PDF Downloaded!</p>
            <p className="text-slate-400 text-sm m-0">Check your downloads folder.</p>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    <User className="w-3 h-3 inline mr-1" />Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={fieldClass("name")}
                    placeholder="John Doe"
                  />
                  {errors.name && <p className="text-red-400 text-xs mt-1 m-0">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    <Phone className="w-3 h-3 inline mr-1" />Phone *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={fieldClass("phone")}
                    placeholder="(555) 123-4567"
                  />
                  {errors.phone && <p className="text-red-400 text-xs mt-1 m-0">{errors.phone}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    <Mail className="w-3 h-3 inline mr-1" />Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={fieldClass("email")}
                    placeholder="john@company.com"
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1 m-0">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    <Building2 className="w-3 h-3 inline mr-1" />Company / Organization
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className={fieldClass("company")}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-[#c9a84c] hover:bg-[#d4b85c] text-[#0a1628] font-semibold rounded-xl text-sm transition-colors border-0 cursor-pointer"
              >
                <FileDown className="w-4 h-4 inline mr-2" />
                Download PDF Report
              </button>
            </form>

            <div className="border-t border-slate-700/50 pt-5">
              <p className="text-xs font-medium text-slate-400 mb-3 m-0">Your PDF includes:</p>
              <ul className="space-y-2 m-0 p-0 list-none">
                {[
                  "Complete lease parameters & assumptions",
                  "Concessions & credits breakdown",
                  "Total deal value breakdown",
                  "Effective rent comparison analysis",
                  "Year-by-year rent schedule",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-500">
                    <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
