export function fmt(val, type = "currency") {
  if (val === null || val === undefined || val === "" || isNaN(val)) return "—";
  if (type === "currency") {
    const n = Number(val);
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    return sign + "$" + abs.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
  if (type === "pct") return (Number(val) * 100).toFixed(2) + "%";
  if (type === "number") return Number(val).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return val;
}

export function fmtCompact(val) {
  if (val === null || val === undefined || val === "" || isNaN(val)) return "—";
  const n = Number(val);
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1e6) return sign + "$" + (abs / 1e6).toFixed(abs % 1e6 === 0 ? 0 : 2) + "M";
  if (abs >= 1e3) return sign + "$" + (abs / 1e3).toFixed(abs % 1e3 === 0 ? 0 : 0) + "K";
  return sign + "$" + abs.toLocaleString("en-US", { maximumFractionDigits: 0 });
}
