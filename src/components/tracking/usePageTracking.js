import { useEffect, useRef } from "react";
import { db } from "@/api/db";

let sessionId = null;
if (typeof window !== "undefined") {
  sessionId = sessionStorage.getItem("kcre_sid");
  if (!sessionId) {
    sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("kcre_sid", sessionId);
  }
}

async function getGeo() {
  try {
    const cached = sessionStorage.getItem("kcre_geo");
    if (cached) return JSON.parse(cached);
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();
    const geo = { city: data.city || "", region: data.region || "", country: data.country_name || "", ip: data.ip || "" };
    sessionStorage.setItem("kcre_geo", JSON.stringify(geo));
    return geo;
  } catch {
    return { city: "", region: "", country: "", ip: "" };
  }
}

export default function usePageTracking(pageName) {
  const startRef = useRef(Date.now());

  useEffect(() => {
    startRef.current = Date.now();

    const track = async () => {
      const geo = await getGeo();
      try {
        db.visitors.create({
          session_id: sessionId,
          page: pageName,
          city: geo.city,
          region: geo.region,
          country: geo.country,
          ip: geo.ip,
          duration_seconds: 0,
          user_agent: navigator.userAgent.slice(0, 200),
          referrer: document.referrer.slice(0, 200),
        });
      } catch {}
    };
    track();
  }, [pageName]);
}
