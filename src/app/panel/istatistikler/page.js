"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand, roles } from "@/config/brand";
import SiteNav from "@/components/SiteNav";

const nf = (n) => new Intl.NumberFormat("tr-TR").format(n || 0);

function Bars({ items, total }) {
  const max = Math.max(1, ...items.map((x) => x.n));
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {items.map((x) => (
        <div key={x.k}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
            <span>{x.k}</span><span className="mu">{nf(x.n)}{total ? ` · %${Math.round((x.n / total) * 100)}` : ""}</span>
          </div>
          <div style={{ height: 8, borderRadius: 99, background: "var(--sf2)", overflow: "hidden", marginTop: 4 }}>
            <i style={{ display: "block", height: "100%", width: `${(x.n / max) * 100}%`, background: "var(--gold)" }} />
          </div>
        </div>
      ))}
      {items.length === 0 && <span className="mu sm">Henüz veri yok.</span>}
    </div>
  );
}

// Sadece admin: kullanıcı ve kullanım istatistikleri
export default function Istatistikler() {
  const sb = getSupabase();
  const [s, setS] = useState(null);
  const [state, setState] = useState("loading");
  const [allCities, setAllCities] = useState(false);

  useEffect(() => {
    sb.auth.getSession().then(async ({ data }) => {
      if (!data.session) { window.location.href = "/giris"; return; }
      const { data: st, error } = await sb.rpc("admin_stats");
      if (error) return setState("denied");
      setS(st); setState("ok");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Tile = ({ v, l }) => <div><b>{nf(v)}</b><span>{l}</span></div>;

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/admin#araclar">← Admin paneli</a></header>
      <h1 style={{ fontSize: 34, margin: "6px 4px 4px" }}>İstatistikler</h1>
      <p className="mu" style={{ margin: "0 4px 14px" }}>Sadece adminler görür. Kişisel bilgi değil, toplam sayılar gösterilir.</p>
      {state === "loading" && <p className="mu">Yükleniyor…</p>}
      {state === "denied" && <div className="card">Bu sayfayı sadece adminler görebilir.</div>}
      {state === "ok" && s && (
        <>
          <div className="tiles">
            <Tile v={s.profiles} l="Profil" />
            <Tile v={s.accounts} l="Hesap" />
            <Tile v={s.new7} l="Yeni üye · 7 gün" />
            <Tile v={s.new30} l="Yeni üye · 30 gün" />
            <Tile v={s.views30} l="Profil görüntülenme · 30 gün" />
            <Tile v={s.interest30} l="Program talebi · 30 gün" />
            <Tile v={s.leads} l={`Aday (${nf(s.leads_new)} yeni)`} />
            <Tile v={s.sponsor_active} l={`Sponsor vitrini (${nf(s.sponsor_requests)} talep)`} />
          </div>
          <p className="sm mu" style={{ margin: "-4px 4px 14px" }}>Hesap açıp henüz profil oluşturmayanlar: {nf(s.accounts - s.profiles)}</p>

          <section className="card"><h2 style={{ fontSize: 20 }}>Rol</h2>
            <Bars items={Object.entries(s.by_role || {}).map(([k, n]) => ({ k: roles[k] || k, n })).sort((a, b) => b.n - a.n)} total={s.profiles} /></section>
          <section className="card"><h2 style={{ fontSize: 20 }}>Şehir</h2>
            <Bars items={allCities ? s.by_city : s.by_city.slice(0, 8)} total={s.profiles} />
            {s.by_city.length > 8 && <button className="btn block" style={{ marginTop: 10, minHeight: 40 }} onClick={() => setAllCities(!allCities)}>{allCities ? "Daha az göster" : `Tüm şehirler (${s.by_city.length})`}</button>}</section>
          <section className="card"><h2 style={{ fontSize: 20 }}>Yaş aralığı</h2>
            <Bars items={s.by_age} total={s.profiles} />
            <p className="sm mu" style={{ margin: "10px 0 0" }}>Doğum yılı isteğe bağlıdır; panelde profil formundan girilir ve profilde gösterilmez.</p></section>
          <section className="card"><h2 style={{ fontSize: 20 }}>Branş</h2><Bars items={s.by_branch} total={s.profiles} /></section>
          <section className="card"><h2 style={{ fontSize: 20 }}>Haftalık yeni üye (son 12 hafta)</h2><Bars items={s.weekly} /></section>
        </>
      )}
      <style>{`.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; } .tiles div { background: var(--sf); border: 1px solid var(--ln); border-radius: 18px; padding: 14px; } .tiles b { display: block; font-size: 26px; } .tiles span { font-size: 12px; color: var(--mu); }`}</style>
      <SiteNav active="panel" />
    </main>
  );
}
