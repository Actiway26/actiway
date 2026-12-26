"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand } from "@/config/brand";
import { AdCard, adImage } from "@/components/AdSlot";
import SiteNav from "@/components/SiteNav";

const PLACES = { home: "Ana sayfa", rehber: "Rehber listesi", yazi: "Rehber yazıları", deneme: "Deneme sınavı sonucu", sporcular: "Sporcular listesi", profil: "Sporcu / antrenör profilleri" };
const EMPTY = { advertiser: "", title: "", body: "", cta: "İncele", link_url: "https://", image_path: "", placements: ["rehber", "yazi", "deneme"], starts_on: "", ends_on: "", active: false };
const today = () => new Date().toISOString().slice(0, 10);

// Sadece admin: reklam yönetimi
export default function Reklamlar() {
  const sb = getSupabase();
  const [state, setState] = useState("loading");
  const [list, setList] = useState([]);
  const [f, setF] = useState({ ...EMPTY, starts_on: today() });
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data, error } = await sb.from("ads").select("*").order("created_at", { ascending: false });
    if (error) return setState("denied");
    setList(data || []); setState("ok");
  }
  useEffect(() => {
    sb.auth.getSession().then(async ({ data }) => {
      if (!data.session) { window.location.href = "/giris"; return; }
      const { data: admin } = await sb.rpc("is_admin");
      if (!admin) return setState("denied");
      load();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3500); };

  async function upload(e) {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true);
    const blob = await new Promise((res) => {
      const img = new Image(); const u = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => { URL.revokeObjectURL(u); res(b); }, "image/jpeg", 0.88); };
      img.onerror = () => res(null); img.src = u;
    });
    if (!blob) { setBusy(false); return flash("Görsel okunamadı."); }
    const path = `ad-${Date.now()}.jpg`;
    const { error } = await sb.storage.from("ads").upload(path, blob, { contentType: "image/jpeg" });
    setBusy(false);
    if (error) return flash("Görsel yüklenemedi: " + error.message);
    setF({ ...f, image_path: path });
  }

  async function save(e) {
    e.preventDefault();
    if (!/^https:\/\/.+\..+/.test(f.link_url)) return flash("Bağlantı https:// ile başlayan tam bir adres olmalı.");
    if (!f.placements.length) return flash("En az bir reklam alanı seçin.");
    setBusy(true);
    const row = { ...f, body: f.body.trim() || null, image_path: f.image_path || null, ends_on: f.ends_on || null, starts_on: f.starts_on || today() };
    const { error } = editId ? await sb.from("ads").update(row).eq("id", editId) : await sb.from("ads").insert(row);
    setBusy(false);
    if (error) return flash("Kaydedilemedi: " + error.message);
    setF({ ...EMPTY, starts_on: today() }); setEditId(null);
    await load(); flash("Reklam kaydedildi.");
  }

  async function toggle(ad) {
    await sb.from("ads").update({ active: !ad.active }).eq("id", ad.id); load();
  }
  async function del(ad) {
    if (!window.confirm(`"${ad.title}" reklamı ve istatistikleri kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return;
    if (ad.image_path && !/^(https:|\/)/.test(ad.image_path)) await sb.storage.from("ads").remove([ad.image_path]);
    await sb.from("ads").delete().eq("id", ad.id); load();
  }
  function edit(ad) {
    setEditId(ad.id);
    setF({ advertiser: ad.advertiser, title: ad.title, body: ad.body || "", cta: ad.cta, link_url: ad.link_url, image_path: ad.image_path || "", placements: ad.placements, starts_on: ad.starts_on || today(), ends_on: ad.ends_on || "", active: ad.active });
    window.scrollTo({ top: document.getElementById("adform").offsetTop - 20, behavior: "smooth" });
  }

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/admin#araclar">← Admin paneli</a></header>
      <h1 style={{ fontSize: 36, margin: "6px 4px 4px" }}>Reklamlar</h1>
      <p className="mu" style={{ margin: "0 4px 14px" }}>Reklamlar her zaman “Sponsorlu” etiketiyle görünür. Sayaçlar kişisel veri tutmaz, sadece toplam gösterim ve tıklamayı sayar.</p>
      {state === "loading" && <p className="mu">Yükleniyor…</p>}
      {state === "denied" && <div className="card">Bu sayfayı sadece adminler görebilir.</div>}
      {msg && <div role="status" className="card" style={{ background: "#fff", color: "#000", fontWeight: 600 }}>{msg}</div>}

      {state === "ok" && (
        <>
          {list.map((ad) => {
            const ctr = ad.impressions ? ((ad.clicks / ad.impressions) * 100).toFixed(1) : "0.0";
            const live = ad.active && ad.starts_on <= today() && (!ad.ends_on || ad.ends_on >= today());
            return (
              <section className="card" key={ad.id} style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <b style={{ fontSize: 17 }}>{ad.advertiser} · {ad.title}</b>
                    <div className="sm mu">{ad.placements.map((p) => PLACES[p]).join(", ")}</div>
                    <div className="sm mu">{ad.starts_on}{ad.ends_on ? ` → ${ad.ends_on}` : " → süresiz"}</div>
                  </div>
                  <span className="pill" style={live ? { background: "#12341f", color: "#7ee2a1", height: "fit-content" } : { height: "fit-content" }}>{live ? "Yayında" : ad.active ? "Tarih dışı" : "Kapalı"}</span>
                </div>
                <div className="stats3">
                  <div><b>{ad.impressions}</b><span>Gösterim</span></div>
                  <div><b>{ad.clicks}</b><span>Tıklama</span></div>
                  <div><b>%{ctr}</b><span>Tıklama oranı</span></div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  <button className="btn" style={{ minHeight: 42 }} onClick={() => toggle(ad)}>{ad.active ? "Durdur" : "Yayınla"}</button>
                  <button className="btn" style={{ minHeight: 42 }} onClick={() => edit(ad)}>Düzenle</button>
                  <button className="btn" style={{ minHeight: 42 }} onClick={() => del(ad)}>Sil</button>
                </div>
              </section>
            );
          })}

          <div className="sec" id="adform"><h2>{editId ? "Reklamı düzenle" : "Yeni reklam"}</h2></div>
          <form className="form card" onSubmit={save}>
            <div className="two">
              <div className="fl"><label htmlFor="a1">Marka</label><input id="a1" required maxLength={60} value={f.advertiser} onChange={set("advertiser")} /></div>
              <div className="fl"><label htmlFor="a2">Buton yazısı</label><input id="a2" required maxLength={24} value={f.cta} onChange={set("cta")} /></div>
            </div>
            <div className="fl"><label htmlFor="a3">Başlık</label><input id="a3" required maxLength={70} value={f.title} onChange={set("title")} /></div>
            <div className="fl"><label htmlFor="a4">Kısa açıklama</label><textarea id="a4" maxLength={160} value={f.body} onChange={set("body")} style={{ minHeight: 70 }} /></div>
            <div className="fl"><label htmlFor="a5">Bağlantı</label><input id="a5" required type="url" value={f.link_url} onChange={set("link_url")} /></div>
            <div className="fl"><label htmlFor="a6">Görsel (yatay, 16:9 önerilir)</label><input id="a6" type="file" accept="image/*" onChange={upload} disabled={busy} />
              {f.image_path && <span className="sm mu">Görsel eklendi. <button type="button" className="pill" style={{ cursor: "pointer" }} onClick={() => setF({ ...f, image_path: "" })}>Kaldır</button></span>}</div>
            <div className="fl"><label>Nerede görünsün?</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {Object.entries(PLACES).map(([k, v]) => {
                  const on = f.placements.includes(k);
                  return <button type="button" key={k} className="pill" aria-pressed={on} style={{ cursor: "pointer", fontSize: 14, padding: "8px 12px", ...(on ? { background: "#fff", color: "#000" } : {}) }}
                    onClick={() => setF({ ...f, placements: on ? f.placements.filter((x) => x !== k) : [...f.placements, k] })}>{on ? "✓ " : ""}{v}</button>;
                })}
              </div></div>
            <div className="two">
              <div className="fl"><label htmlFor="a7">Başlangıç</label><input id="a7" type="date" value={f.starts_on} onChange={set("starts_on")} /></div>
              <div className="fl"><label htmlFor="a8">Bitiş (boş = süresiz)</label><input id="a8" type="date" value={f.ends_on} onChange={set("ends_on")} /></div>
            </div>
            <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 15, cursor: "pointer" }}>
              <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} style={{ width: 20, height: 20 }} />
              Kaydedince yayına al
            </label>
            <p className="note" style={{ margin: 0 }}>Yayına almadan önce kontrol edin: hastalık tedavisi, garantili sonuç veya yanıltıcı iddia içermemeli.</p>
            <div className="sec" style={{ margin: "8px 0 0" }}><h2 style={{ fontSize: 18 }}>Önizleme</h2></div>
            <div style={{ pointerEvents: "none" }}><AdCard ad={{ ...f, image_path: f.image_path ? adImage(f.image_path) : null, title: f.title || "Reklam başlığı", advertiser: f.advertiser || "Marka" }} href="#" /></div>
            <button className="btn pri" disabled={busy}>{editId ? "Değişiklikleri kaydet" : "Reklamı kaydet"}</button>
            {editId && <button type="button" className="btn" onClick={() => { setEditId(null); setF({ ...EMPTY, starts_on: today() }); }}>Vazgeç</button>}
          </form>
        </>
      )}
      <style>{`.stats3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; } .stats3 div { background: var(--sf2); border-radius: 14px; padding: 10px; text-align: center; } .stats3 b { display: block; font-size: 20px; } .stats3 span { font-size: 12px; color: var(--mu); }`}</style>
      <SiteNav active="panel" />
    </main>
  );
}
