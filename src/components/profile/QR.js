"use client";
import { useEffect, useState } from "react";

// Verilen adresin QR kodunu çizer (beyaz zemin, siyah kod)
export default function QR({ text, size = 160 }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let alive = true;
    import("qrcode")
      .then((m) => (m.default || m).toDataURL(text, { margin: 1, width: 600, errorCorrectionLevel: "M" }))
      .then((u) => alive && setSrc(u))
      .catch(() => {});
    return () => { alive = false; };
  }, [text]);
  return (
    <div style={{ width: size, height: size, background: "#fff", borderRadius: 18, padding: 10, display: "grid", placeItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="Profil QR kodu" width={size - 20} height={size - 20} style={{ display: "block" }} /> : <span style={{ color: "#999", fontSize: 12 }}>QR</span>}
    </div>
  );
}
