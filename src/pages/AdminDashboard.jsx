import React, { useState, useEffect, useMemo } from "react";
import { db } from "@/api/db";
import usePageTracking from "@/components/tracking/usePageTracking";
import { Users, FileText, Globe, LayoutGrid } from "lucide-react";

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-medium text-slate-500">{label}</span>
      </div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
    </div>
  );
}

export default function AdminDashboard() {
  usePageTracking("AdminDashboard");
  const [visitors, setVisitors] = useState([]);
  const [leads, setLeads] = useState([]);
  const [activeTab, setActiveTab] = useState("leads");

  useEffect(() => {
    setVisitors(db.visitors.list());
    setLeads(db.leads.list());
  }, []);

  const stats = useMemo(() => {
    const countries = new Set(visitors.map((v) => v.country).filter(Boolean));
    const pages = new Set(visitors.map((v) => v.page).filter(Boolean));
    return {
      totalVisits: visitors.length,
      totalLeads: leads.length,
      countries: countries.size,
      pages: pages.size,
    };
  }, [visitors, leads]);

  const visitsByPage = useMemo(() => {
    const counts = {};
    visitors.forEach((v) => {
      counts[v.page] = (counts[v.page] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [visitors]);

  const topCountries = useMemo(() => {
    const counts = {};
    visitors.forEach((v) => {
      if (v.country) counts[v.country] = (counts[v.country] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [visitors]);

  return (
    <div className="bg-[#f4f3f0] min-h-screen">
      {/* Header */}
      <div className="bg-[#0a1628] py-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-xs font-bold tracking-widest text-slate-500 mb-1">ADMIN</div>
          <h1 className="text-2xl font-bold text-white m-0">Analytics Dashboard</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Visits" value={stats.totalVisits} color="bg-blue-500" />
          <StatCard icon={FileText} label="PDF Leads" value={stats.totalLeads} color="bg-emerald-500" />
          <StatCard icon={Globe} label="Countries" value={stats.countries} color="bg-purple-500" />
          <StatCard icon={LayoutGrid} label="Pages Tracked" value={stats.pages} color="bg-[#c9a84c]" />
        </div>

        {/* Breakdown */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 m-0">Visits by Page</h3>
            {visitsByPage.length === 0 ? (
              <p className="text-sm text-slate-400 m-0">No data yet</p>
            ) : (
              <div className="space-y-2">
                {visitsByPage.map(([page, count]) => (
                  <div key={page} className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">{page}</span>
                    <span className="text-sm font-semibold text-slate-800">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-4 m-0">Top 5 Countries</h3>
            {topCountries.length === 0 ? (
              <p className="text-sm text-slate-400 m-0">No data yet</p>
            ) : (
              <div className="space-y-2">
                {topCountries.map(([country, count]) => (
                  <div key={country} className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">{country}</span>
                    <span className="text-sm font-semibold text-slate-800">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab("leads")}
              className={`px-6 py-3 text-sm font-semibold border-0 cursor-pointer transition-colors ${
                activeTab === "leads"
                  ? "text-[#c9a84c] border-b-2 border-[#c9a84c] bg-white"
                  : "text-slate-400 bg-transparent hover:text-slate-600"
              }`}
            >
              Leads ({leads.length})
            </button>
            <button
              onClick={() => setActiveTab("visitors")}
              className={`px-6 py-3 text-sm font-semibold border-0 cursor-pointer transition-colors ${
                activeTab === "visitors"
                  ? "text-[#c9a84c] border-b-2 border-[#c9a84c] bg-white"
                  : "text-slate-400 bg-transparent hover:text-slate-600"
              }`}
            >
              Visitors ({visitors.length})
            </button>
          </div>

          <div className="overflow-x-auto">
            {activeTab === "leads" ? (
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Phone</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Calculator</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                        No leads captured yet
                      </td>
                    </tr>
                  ) : (
                    leads.slice().reverse().map((lead) => (
                      <tr key={lead.id} className="border-t border-slate-50">
                        <td className="px-4 py-3 text-sm text-slate-700">{lead.name || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{lead.email}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{lead.phone || "—"}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-[#c9a84c]/10 text-[#c9a84c]">
                            {lead.calculator}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-400">
                          {new Date(lead.created_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Page</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">City</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Country</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Referrer</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                        No visitors tracked yet
                      </td>
                    </tr>
                  ) : (
                    visitors.slice().reverse().slice(0, 100).map((v) => (
                      <tr key={v.id} className="border-t border-slate-50">
                        <td className="px-4 py-3 text-sm text-slate-700">{v.page}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{v.city || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{v.country || "—"}</td>
                        <td className="px-4 py-3 text-sm text-slate-400 truncate max-w-[200px]">
                          {v.referrer || "Direct"}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-400">
                          {new Date(v.created_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
