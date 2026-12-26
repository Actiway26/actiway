"use client";
import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand, roles } from "@/config/brand";

const nf = (n) => new Intl.NumberFormat("tr-TR").format(n || 0);
const dt = (s) => (s ? new Date(s).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" }) : "—");
const ago = (s) => {
  if (!s) return "hiç girmedi";
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 86400000);
  return d <= 0 ? "bugün" : d === 1 ? "dün" : `${d} gün önce`;
};
const today = () => new Date().toISOString().slice(0, 10);
const lc = (s) => (s || "").toLocaleLowerCase("tr");

const TABS = [["genel", "Genel"], ["uyeler", "Üyeler"], ["ogrenci", "Öğrenci kartları"], ["araclar", "Araçlar"]];
const FILTERS = [
  ["all", "Hepsi"], ["athlete", "Sporcu"], ["coach", "Antrenör"], ["gym", "Salon"],
  ["noprofile", "Profili yok"], ["hidden", "Gizli"], ["verified", "Doğrulanmış"], ["sponsor", "Sponsor vitrini"],
];

// Sadece admin: tek yerden arka panel
export default function Admin() {
  const sb = getSupabase();
  const [state, setState] = useState("loading");
  const [tab, setTab] = useState("genel");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [leadsNew, setLeadsNew] = useState(0);
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("all");
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState("");

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  async function load() {
    const [st, us, stu] = await Promise.all([
      sb.rpc("admin_stats"),
      sb.rpc("admin_users"),
      sb.from("students").select("id, profile_id, display_name, age, goal, status, created_at, approved_at, photo_count").order("created_at", { ascending: false }),
    ]);
    if (st.error || us.error) return setState("denied");
    setStats(st.data); setUsers(us.data || []); setStudents(stu.data || []); setLeadsNew(st.data?.leads_new || 0);
    setState("ok");
  }

  useEffect(() => {
    try { const h = window.location.hash.slice(1); if (TABS.some(([k]) => k === h)) setTab(h); } catch {}
    sb.auth.getSession().then(async ({ data }) => {
      if (!data.session) { window.location.href = "/giris"; return; }
      const { data: admin } = await sb.rpc("is_admin");
      if (!admin) return setState("denied");
      load();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (k) => { setTab(k); try { history.replaceState(null, "", "#" + k); } catch {} window.scrollTo(0, 0); };
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users]);

  const list = users.filter((u) => {
    if (q && !(lc(u.full_name).includes(lc(q)) || lc(u.email).includes(lc(q)) || lc(u.slug).includes(lc(q)) || lc(u.city).includes(lc(q)))) return false;
    if (flt === "athlete" || flt === "coach" || flt === "gym") return u.role === flt;
    if (flt === "noprofile") return !u.has_profile;
    if (flt === "hidden") return u.has_profile && !u.is_published;
    if (flt === "verified") return u.is_verified;
    if (flt === "sponsor") return u.sponsor_slot_until && u.sponsor_slot_until >= today();
    return true;
  });

  async function setField(u, patch, okText) {
    const { error } = await sb.from("profiles").update(patch).eq("id", u.id);
    if (error) return alert("Kaydedilemedi: " + error.message);
    setUsers(users.map((x) => (x.id === u.id ? { ...x, ...patch } : x)));
    flash(okText);
  }

  async function removeStudent(s) {
    const coach = byId[s.profile_id];
    if (!window.confirm(`"${s.display_name}" kartı ve fotoğrafları kalıcı olarak silinsin mi? (${coach?.full_name || "antrenör"})\nBu işlem geri alınamaz.`)) return;
    const { data: pend } = await sb.storage.from("student-pending").list(`${s.profile_id}/${s.id}`);
    if (pend?.length) await sb.storage.from("student-pending").remove(pend.map((x) => `${s.profile_id}/${s.id}/${x.name}`));
    const { data: ph } = await sb.from("student_photos").select("path").eq("student_id", s.id);
    if (ph?.length) await sb.storage.from("avatars").remove(ph.map((x) => x.path));
    const { error } = await sb.from("students").delete().eq("id", s.id);
    if (error) return alert("Silinemedi: " + error.message);
    setStudents(students.filter((x) => x.id !== s.id));
    flash("Kart silindi.");
  }

  const noProfile = users.filter((u) => !u.has_profile).length;
  const unconfirmed = users.filter((u) => !u.confirmed).length;
  const pendingStu = students.filter((s) => s.status === "pending").length;
  const todo = [
    leadsNew > 0 && { t: `${nf(leadsNew)} yeni aday seni bekliyor`, h: "/panel/adaylar" },
    stats?.sponsor_requests > 0 && { t: `${nf(stats.sponsor_requests)} sponsor vitrini talebi var`, h: "/panel/sponsor-alanlari" },
    noProfile > 0 && { t: `${nf(noProfile)} kişi hesap açmış ama profil oluşturmamış`, f: "noprofile" },
    unconfirmed > 0 && { t: `${nf(unconfirmed)} kişi e-postasını henüz onaylamamış`, f: "all" },
  ].filter(Boolean);

  const Tile = ({ v, l, onClick }) => <button className="tl" onClick={onClick} disabled={!onClick}><b>{nf(v)}</b><span>{l}</span></button>;
  const Sw = ({ on, set, label, hint }) => (
    <label className="sw">
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      <input type="checkbox" role="switch" checked={!!on} onChange={(e) => set(e.target.checked)} />
    </label>
  );

  return (
    <main className="wrap adm">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/panel">Panelim</a></header>
      <h1 style={{ fontSize: 34, margin: "6px 4px 2px" }}>Admin paneli</h1>
      <p className="mu" style={{ margin: "0 4px 12px" }}>Sitenin arka planı. Bu sayfayı sadece adminler görür.</p>

      {state === "loading" && <p className="mu">Yükleniyor…</p>}
      {state === "denied" && <div className="card">Bu sayfayı sadece adminler görebilir.</div>}

      {state === "ok" && (
        <>
          <nav className="atabs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => go(k)}>{l}</button>)}</nav>

          {tab === "genel" && stats && (
            <>
              <div className="tls">
                <Tile v={stats.accounts} l="Hesap" onClick={() => { setFlt("all"); go("uyeler"); }} />
                <Tile v={stats.profiles} l="Profil" onClick={() => { setFlt("all"); go("uyeler"); }} />
                <Tile v={stats.new7} l="Yeni üye · 7 gün" />
                <Tile v={stats.new30} l="Yeni üye · 30 gün" />
                <Tile v={stats.views30} l="Profil görüntülenme · 30 gün" />
                <Tile v={stats.interest30} l="Program talebi · 30 gün" />
                <Tile v={stats.leads} l={`Aday · ${nf(stats.leads_new)} yeni`} onClick={() => (location.href = "/panel/adaylar")} />
                <Tile v={stats.sponsor_active} l={`Sponsor vitrini · ${nf(stats.sponsor_requests)} talep`} onClick={() => (location.href = "/panel/sponsor-alanlari")} />
                <Tile v={students.filter((s) => s.status === "approved").length} l={`Öğrenci kartı · ${nf(pendingStu)} onay bekliyor`} onClick={() => go("ogrenci")} />
                <Tile v={users.filter((u) => u.is_verified).length} l="Doğrulanmış profil" onClick={() => { setFlt("verified"); go("uyeler"); }} />
              </div>

              <section className="card">
                <h2>Yapılacaklar</h2>
                {todo.length === 0 && <p className="mu sm" style={{ margin: 0 }}>Şu an bekleyen bir şey yok.</p>}
                {todo.map((t, i) => (
                  <a key={i} className="todo" href={t.h || "#uyeler"} onClick={(e) => { if (!t.h) { e.preventDefault(); setFlt(t.f); go("uyeler"); } }}>
                    <span>{t.t}</span><span className="mu">→</span>
                  </a>
                ))}
              </section>

              <section className="card">
                <h2>Son katılanlar</h2>
                {users.slice(0, 5).map((u) => (
                  <button key={u.id} className="mini" onClick={() => { setQ(""); setFlt("all"); setOpen(u.id); go("uyeler"); }}>
                    <span><b>{u.full_name || "Profil yok"}</b><small>{u.email}</small></span>
                    <span className="mu sm">{dt(u.created_at)}</span>
                  </button>
                ))}
              </section>
            </>
          )}

          {tab === "uyeler" && (
            <>
              <input className="srch" placeholder="İsim, e-posta, şehir veya link ara" value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="chips">{FILTERS.map(([k, l]) => <button key={k} className={flt === k ? "on" : ""} onClick={() => setFlt(k)}>{l}</button>)}</div>
              <p className="mu sm" style={{ margin: "0 4px 10px" }}>{nf(list.length)} kişi</p>
              {list.map((u) => {
                const isOpen = open === u.id;
                const slot = u.sponsor_slot_until && u.sponsor_slot_until >= today();
                return (
                  <div key={u.id} className={"card urow" + (isOpen ? " open" : "")}>
                    <button className="uhead" onClick={() => setOpen(isOpen ? null : u.id)}>
                      <span style={{ minWidth: 0 }}>
                        <b className="nm">{u.full_name || "Profil oluşturmamış"}{u.is_verified && <i className="vf" title="Doğrulanmış">✓</i>}</b>
                        <small>{u.email}</small>
                        <span className="tags">
                          {u.role && <em>{roles[u.role] || u.role}</em>}
                          {u.city && <em>{u.city}</em>}
                          {u.has_profile && !u.is_published && <em className="w">Gizli</em>}
                          {!u.confirmed && <em className="w">E-posta onaysız</em>}
                          {slot && <em className="g">Sponsor vitrini</em>}
                          {u.badge && <em className="g">{u.badge}</em>}
                        </span>
                      </span>
                      <span className="mu sm" style={{ whiteSpace: "nowrap" }}>{isOpen ? "▲" : "▼"}</span>
                    </button>
                    {isOpen && (
                      <div className="ubody">
                        <div className="facts">
                          <span><small>Katıldı</small>{dt(u.created_at)}</span>
                          <span><small>Son giriş</small>{ago(u.last_sign_in_at)}</span>
                          <span><small>Görüntülenme · 30 gün</small>{nf(u.views30)}</span>
                          <span><small>Program talebi · 30 gün</small>{nf(u.interest30)}</span>
                          <span><small>Paket / program</small>{nf(u.packages)}</span>
                          <span><small>Öğrenci kartı</small>{nf(u.students_approved)}{u.students_pending > 0 ? ` (+${u.students_pending} bekliyor)` : ""}</span>
                          <span><small>Branş</small>{u.branch || "—"}</span>
                          <span><small>Doğum yılı</small>{u.birth_year || "—"}</span>
                          {slot && <span><small>Sponsor vitrini bitişi</small>{dt(u.sponsor_slot_until)}</span>}
                        </div>
                        {u.has_profile ? (
                          <>
                            <Sw on={u.is_verified} label="Doğrulanmış rozeti" hint="Profilde mavi tik olarak görünür."
                              set={(v) => setField(u, { is_verified: v }, v ? "Rozet verildi." : "Rozet kaldırıldı.")} />
                            <Sw on={u.is_published} label="Profil yayında" hint="Kapatırsan profil sitede görünmez, hesap silinmez."
                              set={(v) => { if (!v && !window.confirm(`${u.full_name} profili sitede gizlensin mi?`)) return; setField(u, { is_published: v }, v ? "Profil yayında." : "Profil gizlendi."); }} />
                            <Sw on={u.ads_off} label="ActiWay reklamlarını kapat" hint="Bu profilde site reklamı gösterilmez."
                              set={(v) => setField(u, { ads_off: v }, v ? "Reklamlar kapatıldı." : "Reklamlar açıldı.")} />
                            <BadgeEdit u={u} save={(b) => setField(u, { badge: b || null }, b ? "Unvan kaydedildi." : "Unvan kaldırıldı.")} />
                            <div className="two" style={{ marginTop: 12 }}>
                              <a className="btn" href={`/${u.slug}`} target="_blank" rel="noreferrer">Profili aç</a>
                              <a className="btn" href={`mailto:${u.email}`}>E-posta gönder</a>
                            </div>
                          </>
                        ) : (
                          <div className="two" style={{ marginTop: 12 }}>
                            <a className="btn" href={`mailto:${u.email}`}>E-posta gönder</a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {tab === "ogrenci" && (
            <>
              <p className="mu sm" style={{ margin: "0 4px 10px" }}>Antrenörlerin paylaştığı öğrenci kartları. Uygunsuz bir kart görürsen buradan kaldırabilirsin. “Onay bekliyor” kartlar sitede görünmez.</p>
              {students.length === 0 && <div className="card mu">Henüz öğrenci kartı yok.</div>}
              {students.map((s) => {
                const c = byId[s.profile_id];
                return (
                  <div key={s.id} className="card stu">
                    <div style={{ minWidth: 0 }}>
                      <b>{s.display_name}{s.age ? `, ${s.age}` : ""}</b>
                      <small className="mu">{c?.full_name || "—"} · {dt(s.created_at)} · {s.photo_count || 0} fotoğraf</small>
                      {s.goal && <small className="mu">{s.goal}</small>}
                    </div>
                    <div className="stuact">
                      <em className={s.status === "approved" ? "g" : "w"}>{s.status === "approved" ? "Yayında" : "Onay bekliyor"}</em>
                      {c?.slug && s.status === "approved" && <a className="btn" href={`/${c.slug}`} target="_blank" rel="noreferrer">Gör</a>}
                      <button className="btn" onClick={() => removeStudent(s)}>Kaldır</button>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === "araclar" && (
            <div className="tools">
              <a className="card" href="/panel/adaylar"><b>Aday listesi</b><span className="mu sm">Önizleme sayfasından bırakılan iletişim bilgileri{leadsNew ? ` · ${nf(leadsNew)} yeni` : ""}</span></a>
              <a className="card" href="/panel/reklamlar"><b>Reklamlar</b><span className="mu sm">Site reklamlarını ekle, yayınla, durdur</span></a>
              <a className="card" href="/panel/sponsor-alanlari"><b>Sponsor alanları</b><span className="mu sm">Ücretli sponsor vitrinlerini aç, uzat, kapat{stats?.sponsor_requests ? ` · ${nf(stats.sponsor_requests)} talep` : ""}</span></a>
              <a className="card" href="/panel/istatistikler"><b>İstatistikler</b><span className="mu sm">Şehir, yaş, branş ve haftalık üye grafikleri</span></a>
              <a className="card" href="/?reklamyeri=1"><b>Reklam yerlerini göster</b><span className="mu sm">Sitede reklamların nereye çıktığını işaretli görürsün</span></a>
            </div>
          )}
        </>
      )}

      {msg && <div className="toast">{msg}</div>}

      <style>{`
        .adm h2 { font-size: 20px; margin: 0 0 10px; }
        .atabs { display: flex; gap: 6px; overflow-x: auto; margin: 0 0 14px; padding-bottom: 2px; }
        .atabs button, .chips button { flex: none; border: 1px solid var(--ln); background: var(--sf); color: var(--ink); border-radius: 99px; padding: 9px 14px; font: inherit; font-size: 14px; cursor: pointer; }
        .atabs button.on, .chips button.on { background: var(--ink); color: var(--bg); border-color: var(--ink); font-weight: 700; }
        .tls { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
        .tl { text-align: left; background: var(--sf); border: 1px solid var(--ln); border-radius: 18px; padding: 14px; color: var(--ink); font: inherit; cursor: pointer; }
        .tl:disabled { cursor: default; }
        .tl b { display: block; font-size: 26px; } .tl span { font-size: 12px; color: var(--mu); }
        .todo, .mini { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid var(--ln); color: var(--ink); text-decoration: none; width: 100%; background: none; border-left: 0; border-right: 0; border-bottom: 0; font: inherit; text-align: left; cursor: pointer; }
        .todo:first-of-type, .mini:first-of-type { border-top: 0; }
        .mini small, .uhead small, .stu small { display: block; font-size: 12px; color: var(--mu); overflow: hidden; text-overflow: ellipsis; }
        .adm input:not([type]) { background: var(--sf2); border: 1px solid var(--ln); border-radius: 14px; padding: 12px 14px; color: var(--ink); font: inherit; font-size: 15px; outline: none; }
        .srch { width: 100%; margin-bottom: 10px; box-sizing: border-box; }
        .chips { display: flex; gap: 6px; overflow-x: auto; margin-bottom: 10px; padding-bottom: 2px; }
        .urow { padding: 0; margin-bottom: 8px; overflow: hidden; }
        .uhead { display: flex; justify-content: space-between; gap: 10px; width: 100%; padding: 14px; background: none; border: 0; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
        .nm { display: block; font-size: 16px; }
        .vf { font-style: normal; display: inline-grid; place-items: center; width: 17px; height: 17px; border-radius: 99px; background: #3b82f6; color: #fff; font-size: 11px; margin-left: 6px; vertical-align: 2px; }
        .tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
        .tags em, .stuact em { font-style: normal; font-size: 11px; padding: 3px 8px; border-radius: 99px; background: var(--sf2); color: var(--mu); }
        em.w { background: rgba(255,170,60,.15); color: #ffb45c; } em.g { background: rgba(243,199,107,.14); color: #f3c76b; }
        .ubody { padding: 0 14px 14px; border-top: 1px solid var(--ln); }
        .facts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 12px; padding: 12px 0; font-size: 14px; }
        .facts small { display: block; font-size: 11px; color: var(--mu); }
        .sw { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 11px 0; border-top: 1px solid var(--ln); cursor: pointer; }
        .sw b { display: block; font-size: 14px; } .sw small { display: block; font-size: 12px; color: var(--mu); }
        .sw input { width: 22px; height: 22px; flex: none; accent-color: #fff; }
        .stu { display: flex; justify-content: space-between; gap: 10px; align-items: center; margin-bottom: 8px; }
        .stuact { display: flex; gap: 6px; align-items: center; flex: none; }
        .stuact .btn { min-height: 36px; padding: 0 12px; }
        .tools { display: grid; gap: 8px; } .tools a { display: block; color: var(--ink); text-decoration: none; } .tools b { display: block; font-size: 17px; margin-bottom: 2px; }
        .toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); background: var(--ink); color: var(--bg); padding: 10px 16px; border-radius: 99px; font-weight: 700; font-size: 14px; z-index: 50; }
      `}</style>
    </main>
  );
}

function BadgeEdit({ u, save }) {
  const [v, setV] = useState(u.badge || "");
  const changed = (v.trim() || null) !== (u.badge || null);
  return (
    <div style={{ padding: "11px 0 0", borderTop: "1px solid var(--ln)" }}>
      <b style={{ display: "block", fontSize: 14 }}>Unvan etiketi</b>
      <small className="mu" style={{ display: "block", fontSize: 12, marginBottom: 8 }}>Profilde altın etiket olarak görünür (ör. IFBB Pro, Milli Sporcu). Sadece belgesini gördüğün kişilere ver.</small>
      <div style={{ display: "flex", gap: 6 }}>
        <input value={v} maxLength={30} placeholder="Boş bırakılırsa görünmez" onChange={(e) => setV(e.target.value)} style={{ flex: 1, minWidth: 0 }} />
        <button className="btn" disabled={!changed} onClick={() => save(v.trim())} style={{ minHeight: 44 }}>Kaydet</button>
      </div>
    </div>
  );
}
