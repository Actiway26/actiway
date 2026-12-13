"use client";
import { useEffect, useState } from "react";
import { publicUrl } from "@/lib/supabase";
import { uploadImage } from "@/components/panel/Extras";
import SponsorBanner from "@/components/profile/SponsorBanner";

const EMPTY = { sponsor_name: "", title: "", discount_code: "", link_url: "", image_path: "" };
const today = () => new Date().toISOString().slice(0, 10);
const trDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

// Sporcu paneli: ücretli sponsor vitrini kartını hazırlama ve istatistikler
export default function SponsorSlot({ sb, uid, until, ok, fail }) {
  const [f, setF] = useState(EMPTY);
  const [stats, setStats] = useState(null);
  const [exists, setExists] = useState(false);
  const [busy, setBusy] = useState(false);
  const [req, setReq] = useState(null);
  const active = until && until >= today();

  useEffect(() => {
    sb.from("sponsor_requests").select("requested_at").eq("profile_id", uid).maybeSingle().then(({ data }) => setReq(data?.requested_at || null));
    sb.from("sponsor_banners").select("*").eq("profile_id", uid).maybeSingle().then(({ data }) => {
      if (!data) return;
      setExists(true);
      setStats({ impressions: data.impressions, clicks: data.clicks });
      setF({ sponsor_name: data.sponsor_name || "", title: data.title || "", discount_code: data.discount_code || "", link_url: data.link_url || "", image_path: data.image_path || "" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function onImage(e) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true);
    try { const path = await uploadImage(sb, uid, file, "sponsor", 1600); setF({ ...f, image_path: path }); }
    catch (er) { fail("Görsel yüklenemedi: " + er.message); }
    setBusy(false);
  }

  async function save(e) {
    e.preventDefault();
    if (f.link_url && !/^https:\/\/.+\..+/.test(f.link_url)) return fail("Bağlantı https:// ile başlayan tam bir adres olmalı.");
    setBusy(true);
    const row = { profile_id: uid, sponsor_name: f.sponsor_name.trim(), title: f.title.trim() || null, discount_code: f.discount_code.trim() || null, link_url: f.link_url.trim() || null, image_path: f.image_path || null };
    const { error } = exists
      ? await sb.from("sponsor_banners").update(row).eq("profile_id", uid)
      : await sb.from("sponsor_banners").insert(row);
    setBusy(false);
    if (error) return fail("Kaydedilemedi: " + error.message);
    setExists(true);
    ok(active ? "Sponsor kartın güncellendi." : "Sponsor kartın kaydedildi. Alan açıldığında profilinde görünecek.");
  }

  const ctr = stats?.impressions ? ((stats.clicks / stats.impressions) * 100).toFixed(1) : "0.0";
  async function request(on) {
    setBusy(true);
    const { error } = on
      ? await sb.from("sponsor_requests").upsert({ profile_id: uid, requested_at: new Date().toISOString() })
      : await sb.from("sponsor_requests").delete().eq("profile_id", uid);
    setBusy(false);
    if (error) return fail("İşlem yapılamadı: " + error.message);
    setReq(on ? new Date().toISOString() : null);
    ok(on ? "Talebin alındı. Seninle iletişime geçeceğiz." : "Talebin geri alındı.");
  }

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <b style={{ fontSize: 18 }}>Sponsor vitrini</b>
        <span className="pill" style={active ? { background: "#12341f", color: "#7ee2a1" } : {}}>{active ? `${trDate(until)} tarihine kadar açık` : "Kapalı"}</span>
      </div>
      <p className="sm mu" style={{ margin: "8px 0 12px" }}>
        Sponsorunu profilinin en üstünde, büyük ve görselli bir kartla göster. Alan açıkken profilinde ActiWay reklamı görünmez; sponsorun tek başına öne çıkar. Bu ücretli bir ektir.
      </p>
      {!active && !req && <button className="btn pri block" disabled={busy} onClick={() => request(true)} style={{ marginBottom: 12 }}>Sponsor vitrini talep et</button>}
      {!active && req && (
        <div className="card" style={{ background: "var(--sf2)", padding: 12, marginBottom: 12 }}>
          <b>Talebin alındı</b> <span className="sm mu">({new Date(req).toLocaleDateString("tr-TR")})</span>
          <p className="sm mu" style={{ margin: "4px 0 8px" }}>Ödeme ve açılış için seninle iletişime geçeceğiz. Bu arada kartını hazırlayabilirsin.</p>
          <button className="btn" style={{ minHeight: 38 }} disabled={busy} onClick={() => request(false)}>Talebi geri al</button>
        </div>
      )}

      {exists && stats && (
        <div className="stats3">
          <div><b>{stats.impressions}</b><span>Görüntülenme</span></div>
          <div><b>{stats.clicks}</b><span>Tıklama</span></div>
          <div><b>%{ctr}</b><span>Tıklama oranı</span></div>
        </div>
      )}

      <details>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>{exists ? "Kartı düzenle" : "Kartını hazırla"}</summary>
        <form className="form" style={{ marginTop: 12 }} onSubmit={save}>
          <div className="two">
            <div className="fl"><label htmlFor="sp1">Sponsor adı</label><input id="sp1" required maxLength={60} value={f.sponsor_name} onChange={set("sponsor_name")} /></div>
            <div className="fl"><label htmlFor="sp2">İndirim kodu</label><input id="sp2" maxLength={30} value={f.discount_code} onChange={set("discount_code")} placeholder="EMRE10" /></div>
          </div>
          <div className="fl"><label htmlFor="sp3">Kısa mesaj</label><input id="sp3" maxLength={80} value={f.title} onChange={set("title")} placeholder="Tüm ürünlerde %10 indirim" /></div>
          <div className="fl"><label htmlFor="sp4">Sponsorun sitesi</label><input id="sp4" type="url" value={f.link_url} onChange={set("link_url")} placeholder="https://" /></div>
          <div className="fl"><label htmlFor="sp5">Görsel (yatay, 16:9)</label><input id="sp5" type="file" accept="image/*" onChange={onImage} disabled={busy} />
            {f.image_path && <span className="sm mu">Görsel eklendi.</span>}</div>
          <p className="note" style={{ margin: 0 }}>Sponsorunun logosunu ve görsellerini kullanmak için izni olduğundan emin ol. Sağlık ya da garanti iddiası yazma.</p>
          {f.sponsor_name && (
            <div style={{ pointerEvents: "none" }}>
              <div className="sm mu" style={{ margin: "4px 0 6px" }}>Önizleme</div>
              <SponsorBanner profileId={uid} b={{ ...f, image_path: f.image_path }} embedded />
            </div>
          )}
          <button className="btn pri" disabled={busy}>Kaydet</button>
        </form>
      </details>
      <style>{`.stats3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0 0 12px; } .stats3 div { background: var(--sf2); border-radius: 14px; padding: 10px; text-align: center; } .stats3 b { display: block; font-size: 20px; } .stats3 span { font-size: 12px; color: var(--mu); }`}</style>
    </div>
  );
}
