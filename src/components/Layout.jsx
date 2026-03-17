import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { RefreshCw, Building2, Home, FileText, LayoutDashboard } from "lucide-react";

const PUBLIC_NAV = [
  { label: "Home", path: "/", icon: Home },
  { label: "1031 Exchange", path: "/calculator", icon: RefreshCw },
  { label: "Sale Leaseback", path: "/sale-leaseback", icon: Building2 },
  { label: "Effective Rent", path: "/effective-rent", icon: FileText },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const adminFlag = localStorage.getItem("kcre_admin");
    if (adminFlag === "true") setIsAdmin(true);
  }, []);

  const navItems = isAdmin
    ? [...PUBLIC_NAV, { label: "Admin", path: "/admin", icon: LayoutDashboard }]
    : PUBLIC_NAV;

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      <nav style={{ background: "#070f1e", borderBottom: "1px solid rgba(201,168,76,0.15)" }}>
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 shrink-0 no-underline">
            <span className="text-lg font-light tracking-tight text-white">
              KCRE<span className="text-[#c9a84c] font-semibold">.AI</span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            {navItems.map(({ label, path, icon: Icon }) => {
              const active = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all no-underline
                    ${active
                      ? "bg-[#c9a84c]/15 text-[#c9a84c] border border-[#c9a84c]/25"
                      : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
}
