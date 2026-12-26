"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand, roles } from "@/config/brand";
import SiteNav from "@/components/SiteNav";

const today = () => new Date().toISOString().slice(0, 10);
const addMonths = (from, n) => { const d = new Date((from && from >= today() ? from : today()) + "T00:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); };

// Sadece admin: sporcuların ücretli sponsor vitrinini açma / uzatma / kapatma
export default function SponsorAlanlari() {
  const sb = getSupabase();
  const [state, setState] = useState("loading");
  const [rows, setRows] = useState([]);
  const [banners, setBanners] = useState({});
  const [reqs, setReqs] = useState({});
  const [q, setQ] = useState("");

  async function load() {
    const [{ data: ps, error }, { data: bs }, { data: rq }] = await Promise.all([
      sb.from("profiles").select("id, full_name, slug, role, sponsor_slot_until").order("full_name"),
      sb.from("sponsor_banners").select("profile_id, sponsor_name, impressions, clicks"),
      sb.from("sponsor_requests").select("profile_id, requested_at"),
    ]);
    if (error) return setState("denied");
    setRows(ps || []);
    setBanners(Object.fromEntries((bs || []).map((b) => [b.profile_id, b])));
    setReqs(Object.fromEntries((rq || []).map((r) => [r.profile_id, r.requested_at])));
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

  async function setUntil(p, until) {
    if (until === null && !window.confirm(`${p.full_name} için sponsor vitrini kapatılsın mı?`)) return;
    const { error } = await sb.from("profiles").update({ sponsor_slot_until: until }).eq("id", p.id);
    if (error) return alert("Kaydedilemedi: " + error.message);
    if (until && reqs[p.id]) await sb.from("sponsor_requests").delete().eq("profile_id", p.id);
    load();
  }

  const list = rows.filter((r) => !q || r.full_name.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")) || r.slug.includes(q))
    .sort((a, b) => (reqs[b.id] ? 1 : 0) - (reqs[a.id] ? 1 : 0));
  const activeCount = rows.filter((r) => r.sponsor_slot_until && r.sponsor_slot_until >= today()).length;

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/admin#araclar">← Admin paneli</a></header>
      <h1 style={{ fontSize: 34, margin: "6px 4px 4px" }}>Sponsor alanları</h1>
      <p className="mu" style={{ margin: "0 4px 14px" }}>Ödemeyi aldığın sporcunun sponsor vitrinini buradan aç veya uzat. Süre dolunca kart kendiliğinden kapanır. Şu an {activeCount} açık alan var.</p>
      {state === "loading" && <p className="mu">Yükleniyor…</p>}
      {state === "denied" && <div className="card">Bu sayfayı sadece adminler görebilir.</div>}
      {state === "ok" && (
        <>
          <div className="fl" style={{ marginBottom: 12 }}><input placeholder="İsim veya kısa link ara" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ara" /></div>
          {list.map((p) => {
            const active = p.sponsor_slot_until && p.sponsor_slot_until >= today();
            const b = banners[p.id];
            return (
              <section className="card" key={p.id} style={{ padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <a href={`/${p.slug}`} target="_blank" rel="noopener" style={{ textDecoration: "none" }}><b style={{ fontSize: 17 }}>{p.full_name}</b></a>
                    <div className="sm mu">{roles[p.role]} · /{p.slug}</div>
                    {reqs[p.id] && <div className="sm" style={{ color: "#f3c76b", fontWeight: 700 }}>Talep var · {new Date(reqs[p.id]).toLocaleDateString("tr-TR")}</div>}
                    <div className="sm mu">{b ? `Kart hazır: ${b.sponsor_name} · ${b.impressions} görüntülenme · ${b.clicks} tıklama` : "Kart henüz hazırlanmadı"}</div>
                  </div>
                  <span className="pill" style={{ height: "fit-content", ...(active ? { background: "#12341f", color: "#7ee2a1" } : {}) }}>{active ? `${p.sponsor_slot_until}'e kadar` : "Kapalı"}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 12 }}>
                  <button className="btn" style={{ minHeight: 40, padding: 0 }} onClick={() => setUntil(p, addMonths(p.sponsor_slot_until, 1))}>+1 ay</button>
                  <button className="btn" style={{ minHeight: 40, padding: 0 }} onClick={() => setUntil(p, addMonths(p.sponsor_slot_until, 3))}>+3 ay</button>
                  <button className="btn" style={{ minHeight: 40, padding: 0 }} onClick={() => setUntil(p, addMonths(p.sponsor_slot_until, 12))}>+1 yıl</button>
                  <button className="btn" style={{ minHeight: 40, padding: 0 }} disabled={!p.sponsor_slot_until} onClick={() => setUntil(p, null)}>Kapat</button>
                </div>
              </section>
            );
          })}
        </>
      )}
      <SiteNav active="panel" />
    </main>
  );
}
