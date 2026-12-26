"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand, roles } from "@/config/brand";
import SiteNav from "@/components/SiteNav";

const STATUS = { new: "Yeni", contacted: "Arandı", converted: "Üye oldu", rejected: "İlgilenmiyor" };

function wa(phone, name) {
  let d = (phone || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "90" + d.slice(1);
  if (d.length === 10) d = "90" + d;
  return d ? `https://wa.me/${d}?text=${encodeURIComponent(`Merhaba ${name}, ${brand.name} profil önizlemenizi gördük. Profilinizi birlikte yayına alalım mı?`)}` : null;
}

// Sadece admin: önizleme sayfasından gelen adaylar
export default function Adaylar() {
  const sb = getSupabase();
  const [state, setState] = useState("loading"); // loading | denied | ok
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);

  async function load() {
    const { data, error } = await sb.from("leads").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) return setState("denied");
    setRows(data || []);
    setState("ok");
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

  async function setStatus(id, status) {
    await sb.from("leads").update({ status }).eq("id", id);
    setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
  }
  async function remove(r) {
    if (!window.confirm(`${r.full_name} adlı aday kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return;
    await sb.from("leads").delete().eq("id", r.id);
    setRows(rows.filter((x) => x.id !== r.id));
  }

  const list = rows.filter((r) => filter === "all" || r.status === filter);
  const counts = Object.fromEntries(Object.keys(STATUS).map((k) => [k, rows.filter((r) => r.status === k).length]));

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/admin#araclar">← Admin paneli</a></header>
      <h1 style={{ fontSize: 36, margin: "6px 4px 4px" }}>Aday listesi</h1>
      <p className="mu" style={{ margin: "0 4px 14px" }}>Önizleme sayfasında bilgi bırakan, iletişim izni veren kişiler.</p>

      {state === "loading" && <p className="mu">Yükleniyor…</p>}
      {state === "denied" && <div className="card">Bu sayfayı sadece adminler görebilir.</div>}

      {state === "ok" && (
        <>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            <button className="pill" style={{ cursor: "pointer", ...(filter === "all" ? { background: "#fff", color: "#000" } : {}) }} onClick={() => setFilter("all")}>Tümü ({rows.length})</button>
            {Object.entries(STATUS).map(([k, v]) => (
              <button key={k} className="pill" style={{ cursor: "pointer", ...(filter === k ? { background: "#fff", color: "#000" } : {}) }} onClick={() => setFilter(k)}>{v} ({counts[k]})</button>
            ))}
          </div>
          {list.length === 0 && <div className="empty">Henüz aday yok.</div>}
          {list.map((r) => {
            const link = wa(r.phone, r.full_name);
            const d = r.data || {};
            return (
              <section className="card" key={r.id} style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <b style={{ fontSize: 18 }}>{r.full_name}</b>
                    <div className="sm mu">{[roles[r.role], r.branch, r.city].filter(Boolean).join(" · ")}</div>
                    <div className="sm mu">{new Date(r.created_at).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })}</div>
                  </div>
                  <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} aria-label="Durum"
                    style={{ height: 38, borderRadius: 10, background: "var(--sf2)", border: "1px solid var(--ln)", padding: "0 8px" }}>
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className="sm" style={{ marginTop: 10, display: "grid", gap: 2 }}>
                  {r.phone && <span>📞 {r.phone}</span>}
                  {r.email && <span>✉️ {r.email}</span>}
                </div>
                <div className="two" style={{ marginTop: 12 }}>
                  {link ? <a className="btn pri" href={link} target="_blank" rel="noopener">WhatsApp</a> : <span />}
                  <button className="btn" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "Gizle" : "Ayrıntılar"}</button>
                </div>
                {open === r.id && (
                  <div className="sm mu" style={{ marginTop: 12, display: "grid", gap: 6 }}>
                    {d.bio && <p style={{ margin: 0, whiteSpace: "pre-line" }}>{d.bio}</p>}
                    {d.instagram && <span>Instagram: {d.instagram}</span>}
                    {d.competitions?.length > 0 && <span>Müsabakalar: {d.competitions.map((c) => c.name).join(", ")}</span>}
                    {d.sponsors?.length > 0 && <span>Sponsorlar: {d.sponsors.map((s) => s.name).join(", ")}</span>}
                    <span>İzin: {r.consent_text}</span>
                    <button className="btn" style={{ marginTop: 6 }} onClick={() => remove(r)}>Adayı sil</button>
                  </div>
                )}
              </section>
            );
          })}
        </>
      )}
      <SiteNav active="panel" />
    </main>
  );
}
