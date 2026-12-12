"use client";
import { useEffect, useState } from "react";
import { getSupabase, publicUrl } from "@/lib/supabase";

// Sporcunun ücretli sponsor vitrini: profilin üst kısmında büyük kart
export default function SponsorBanner({ profileId, b, embedded = false }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!embedded) getSupabase().rpc("sb_view", { p_profile: profileId }).then(() => {});
  }, [profileId, embedded]);
  const img = publicUrl(b.image_path);
  async function copy() {
    try { await navigator.clipboard.writeText(b.discount_code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }
  return (
    <section className="card spb">
      <div className="spb-top"><span className="spb-lbl">Sponsorum</span><b>{b.sponsor_name}</b></div>
      {img && <div className="spb-img" style={{ backgroundImage: `url("${img}")` }} role="img" aria-label={b.sponsor_name} />}
      {b.title && <p className="spb-title">{b.title}</p>}
      {b.discount_code && (
        <button type="button" className="spb-code" onClick={copy} aria-label="İndirim kodunu kopyala">
          <span className="sm mu">İndirim kodu</span>
          <b>{b.discount_code}</b>
          <span className="sm">{copied ? "Kopyalandı ✓" : "Kopyala"}</span>
        </button>
      )}
      {b.link_url && <a className="btn pri block" style={{ marginTop: 12 }} href={`/sponsor/${profileId}`} target="_blank" rel="sponsored noopener">{b.sponsor_name} sitesine git</a>}
      <style>{`
        .spb { background: radial-gradient(120% 80% at 100% 0, rgba(212,162,76,.18), transparent 60%), var(--sf); }
        .spb-top { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; font-size: 17px; }
        .spb-lbl { font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 99px; background: linear-gradient(135deg, #b8862f, #e6bd6b); color: #1a1205; }
        .spb-img { aspect-ratio: 16/9; border-radius: 18px; background: var(--sf2) center/cover no-repeat; }
        .spb-title { font-size: 18px; font-weight: 700; margin: 12px 0 0; line-height: 1.3; }
        .spb-code { width: 100%; margin-top: 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-radius: 16px; border: 1px dashed var(--gold); background: var(--sf2); color: var(--ink); cursor: pointer; }
        .spb-code b { font-size: 18px; letter-spacing: .04em; }
      `}</style>
    </section>
  );
}
