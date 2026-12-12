"use client";
import { useEffect, useState } from "react";
import { getSupabase, SUPABASE_URL } from "@/lib/supabase";

export function adImage(path) {
  if (!path) return null;
  if (/^https:\/\//.test(path) || path.startsWith("/")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/ads/${path}`;
}

// Görünüm (önizleme için de kullanılır)
export function AdCard({ ad, href }) {
  const img = adImage(ad.image_path);
  return (
    <a className="card adcard" href={href} target="_blank" rel="sponsored noopener">
      <div className="adtop"><span className="adlbl">Sponsorlu</span><span className="sm mu">{ad.advertiser}</span></div>
      {img && <div className="adimg" style={{ backgroundImage: `url("${img}")` }} role="img" aria-label={ad.advertiser} />}
      <b className="adttl">{ad.title}</b>
      {ad.body && <p className="adbody">{ad.body}</p>}
      <span className="btn block adcta">{ad.cta || "İncele"}</span>
      <style>{`
        .adcard { display: block; text-decoration: none; }
        .adtop { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .adlbl { font-size: 12px; font-weight: 700; letter-spacing: .02em; padding: 4px 10px; border-radius: 99px; background: var(--sf3); color: var(--mu2); }
        .adimg { aspect-ratio: 16/9; border-radius: 16px; background: var(--sf2) center/cover no-repeat; margin-bottom: 12px; }
        .adttl { display: block; font-size: 20px; line-height: 1.25; }
        .adbody { color: var(--mu2); margin: 6px 0 0; line-height: 1.5; }
        .adcta { margin-top: 12px; min-height: 46px; }
      `}</style>
    </a>
  );
}

// Belirli bir alandaki yayındaki reklamlardan birini gösterir; gösterimi sayar (kişisel veri yok)
const NAMES = { home: "Ana sayfa", rehber: "Rehber listesi", yazi: "Rehber yazısı", deneme: "Deneme sınavı sonucu", sporcular: "Sporcular listesi", profil: "Sporcu / antrenör profili" };

export default function AdSlot({ placement }) {
  const [ad, setAd] = useState(null);
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    let off = false;
    if (new URLSearchParams(window.location.search).has("reklamyeri")) { setPreview(true); return; }
    const sb = getSupabase();
    sb.from("ads").select("id, advertiser, title, body, cta, image_path, placements")
      .contains("placements", [placement]).eq("active", true).limit(20)
      .then(({ data }) => {
        if (off || !data?.length) return;
        const pick = data[Math.floor(Math.random() * data.length)];
        setAd(pick);
        sb.rpc("ad_view", { p_id: pick.id }).then(() => {});
      });
    return () => { off = true; };
  }, [placement]);
  if (preview) return (
    <div className="card" style={{ border: "2px dashed var(--gold)", background: "transparent", textAlign: "center", padding: "34px 16px" }}>
      <span className="adlbl" style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 99, background: "var(--sf3)", color: "var(--mu2)" }}>Sponsorlu</span>
      <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10 }}>Reklam alanı</div>
      <div className="sm mu">{NAMES[placement] || placement}</div>
    </div>
  );
  if (!ad) return null;
  return <AdCard ad={ad} href={`/reklam/${ad.id}`} />;
}
