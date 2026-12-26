"use client";
import { useEffect, useMemo, useState } from "react";
import { getSupabase, publicUrl } from "@/lib/supabase";
import { brand, roles, goals } from "@/config/brand";
import { MfaChallenge, MfaSetup } from "@/components/admin/Mfa";

const nf = (n) => new Intl.NumberFormat("tr-TR").format(n || 0);
const dt = (s) => (s ? new Date(s).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" }) : "—");
const ago = (s) => {
  if (!s) return "hiç girmedi";
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 86400000);
  return d <= 0 ? "bugün" : d === 1 ? "dün" : `${d} gün önce`;
};
const today = () => new Date().toISOString().slice(0, 10);
const lc = (s) => (s || "").toLocaleLowerCase("tr");

const TABS = [["genel", "Genel"], ["onay", "Onay bekleyenler"], ["uyeler", "Üyeler"], ["basvuru", "Başvurular"], ["sikayet", "Şikâyetler"], ["ogrenci", "Öğrenci kartları"], ["guvenlik", "Güvenlik"], ["araclar", "Araçlar"]];
const REASON = { sahte: "Sahte profil / taklit", foto: "Başkasının fotoğrafı", uygunsuz: "Uygunsuz içerik", yaniltici: "Yanıltıcı bilgi", diger: "Diğer" };
const FILTERS = [
  ["all", "Hepsi"], ["pending", "Onay bekliyor"], ["athlete", "Sporcu"], ["coach", "Antrenör"], ["gym", "Salon"],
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
  const [verifs, setVerifs] = useState([]);
  const [reports, setReports] = useState([]);
  const [mfaOn, setMfaOn] = useState(true);

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };

  async function load() {
    const [st, us, stu, vr, rp, mf] = await Promise.all([
      sb.rpc("admin_stats"),
      sb.rpc("admin_users"),
      sb.from("students").select("id, profile_id, display_name, age, goal, status, created_at, approved_at, photo_count").order("created_at", { ascending: false }),
      sb.from("verification_requests").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("reports").select("*").order("created_at", { ascending: false }).limit(200),
      sb.auth.mfa.listFactors(),
    ]);
    if (st.error || us.error) return setState("denied");
    setStats(st.data); setUsers(us.data || []); setStudents(stu.data || []); setLeadsNew(st.data?.leads_new || 0);
    setVerifs(vr.data || []); setReports(rp.data || []);
    setMfaOn(!!(mf.data?.totp || []).find((x) => x.status === "verified"));
    setState("ok");
  }

  useEffect(() => {
    try { const h = window.location.hash.slice(1); if (TABS.some(([k]) => k === h)) setTab(h); } catch {}
    sb.auth.getSession().then(async ({ data }) => {
      if (!data.session) { window.location.href = "/giris"; return; }
      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel === "aal1" && aal?.nextLevel === "aal2") return setState("mfa");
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
    if (flt === "pending") return u.approval_status === "pending";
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

  async function review(v, approve, badge, note) {
    if (!approve && !window.confirm("Başvuru reddedilsin mi?")) return;
    const { error } = await sb.rpc("admin_review_verification", { p_id: v.id, p_approve: approve, p_badge: badge || null, p_note: note || null });
    if (error) return alert("Kaydedilemedi: " + error.message);
    await sb.storage.from("verification-docs").remove([v.document_path]);
    setVerifs(verifs.map((x) => (x.id === v.id ? { ...x, status: approve ? "approved" : "rejected", admin_note: note || null, reviewed_at: new Date().toISOString() } : x)));
    if (approve) setUsers(users.map((u) => (u.id === v.profile_id ? { ...u, is_verified: true, badge: badge || u.badge } : u)));
    flash(approve ? "Onaylandı, mavi tik verildi." : "Başvuru reddedildi.");
  }
  async function openDoc(v) {
    const w = window.open("", "_blank");
    const { data, error } = await sb.storage.from("verification-docs").createSignedUrl(v.document_path, 120);
    if (error || !data?.signedUrl) { w && w.close(); return alert("Belge açılamadı (incelenen başvuruların belgesi silinir)."); }
    if (w) w.location.href = data.signedUrl; else window.location.href = data.signedUrl;
  }
  async function closeReport(r, status, hide) {
    if (hide) {
      const u = byId[r.profile_id];
      if (!window.confirm(`${u?.full_name || "Bu profil"} sitede gizlensin mi? (Hesap silinmez, sonra Üyeler'den tekrar açabilirsin.)`)) return;
      const { error: he } = await sb.from("profiles").update({ is_published: false }).eq("id", r.profile_id);
      if (he) return alert("Gizlenemedi: " + he.message);
      setUsers(users.map((x) => (x.id === r.profile_id ? { ...x, is_published: false } : x)));
    }
    const ids = hide ? reports.filter((x) => x.profile_id === r.profile_id && x.status === "open").map((x) => x.id) : [r.id];
    const { data: me } = await sb.auth.getUser();
    const { error } = await sb.from("reports").update({ status, resolved_by: me?.user?.id || null, resolved_at: new Date().toISOString() }).in("id", ids);
    if (error) return alert("Kaydedilemedi: " + error.message);
    setReports(reports.map((x) => (ids.includes(x.id) ? { ...x, status } : x)));
    flash(hide ? "Profil gizlendi, şikâyet kapatıldı." : status === "resolved" ? "Çözüldü olarak işaretlendi." : "Şikâyet yok sayıldı.");
  }

  async function decide(u, approve, note) {
    if (!approve && !window.confirm(`${u.full_name} profili reddedilsin mi? Profil sitede görünmez, kişi notunu panelinde görür.`)) return;
    const patch = approve
      ? { approval_status: "approved", is_published: true, review_note: null, reviewed_at: new Date().toISOString() }
      : { approval_status: "rejected", is_published: false, review_note: (note || "").slice(0, 300) || null, reviewed_at: new Date().toISOString() };
    await setField(u, patch, approve ? "Profil onaylandı, artık sitede görünüyor." : "Profil reddedildi.");
  }

  const pendingP = users.filter((u) => u.has_profile && u.approval_status === "pending");
  const pendingV = verifs.filter((v) => v.status === "pending");
  const openR = reports.filter((r) => r.status === "open");
  const noProfile = users.filter((u) => !u.has_profile).length;
  const unconfirmed = users.filter((u) => !u.confirmed).length;
  const pendingStu = students.filter((s) => s.status === "pending").length;
  const todo = [
    !mfaOn && { t: "Admin hesabında iki aşamalı giriş kapalı, açmanı öneririm", g: "guvenlik" },
    pendingP.length > 0 && { t: `${nf(pendingP.length)} yeni profil onayını bekliyor`, g: "onay" },
    pendingV.length > 0 && { t: `${nf(pendingV.length)} doğrulama başvurusu bekliyor`, g: "basvuru" },
    openR.length > 0 && { t: `${nf(openR.length)} açık şikâyet var`, g: "sikayet" },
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
      {state === "mfa" && <MfaChallenge sb={sb} onDone={() => { setState("loading"); load(); }} />}

      {state === "ok" && (
        <>
          <nav className="atabs">{TABS.map(([k, l]) => { const n = k === "onay" ? pendingP.length : k === "basvuru" ? pendingV.length : k === "sikayet" ? openR.length : 0; return <button key={k} className={tab === k ? "on" : ""} onClick={() => go(k)}>{l}{n > 0 && <i className="cnt">{n}</i>}</button>; })}</nav>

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
                  <a key={i} className="todo" href={t.h || "#" + (t.g || "uyeler")} onClick={(e) => { if (!t.h) { e.preventDefault(); if (t.g) go(t.g); else { setFlt(t.f); go("uyeler"); } } }}>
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
                          {u.approval_status === "pending" && <em className="w">Onay bekliyor</em>}
                          {u.approval_status === "rejected" && <em className="w">Reddedildi</em>}
                          {u.has_profile && !u.is_published && u.approval_status === "approved" && <em className="w">Gizli</em>}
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
                              set={(v) => { if (!v && !window.confirm(`${u.full_name} profili sitede gizlensin mi?`)) return; setField(u, v ? { is_published: true, approval_status: "approved", review_note: null } : { is_published: false }, v ? "Profil yayında." : "Profil gizlendi."); }} />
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

          {tab === "onay" && (
            <>
              <p className="mu sm" style={{ margin: "0 4px 10px" }}>Siteye yeni kaydolan profiller. Sen onaylayana kadar sitede görünmezler. Kişi bu sürede panelinde “Profilin inceleniyor” yazısını görür.</p>
              {pendingP.length === 0 && <div className="card mu">Onay bekleyen profil yok.</div>}
              {pendingP.map((u) => <ApproveCard key={u.id} u={u} decide={decide} />)}
            </>
          )}

          {tab === "basvuru" && (
            <>
              <p className="mu sm" style={{ margin: "0 4px 10px" }}>Üyelerin mavi tik başvuruları. Belgeyi açıp kontrol et; onaylarsan mavi tik ve istersen unvan etiketi kendiliğinden verilir. Karar verince belge sistemden silinir.</p>
              {pendingV.length === 0 && <div className="card mu">Bekleyen başvuru yok.</div>}
              {pendingV.map((v) => <VerifyCard key={v.id} v={v} u={byId[v.profile_id]} openDoc={openDoc} review={review} />)}
              {verifs.some((v) => v.status !== "pending") && <h2 style={{ margin: "18px 4px 8px", fontSize: 17 }}>Sonuçlananlar</h2>}
              {verifs.filter((v) => v.status !== "pending").slice(0, 20).map((v) => (
                <div key={v.id} className="card mini2">
                  <span><b>{byId[v.profile_id]?.full_name || "—"}</b><small>{dt(v.reviewed_at)}{v.admin_note ? ` · ${v.admin_note}` : ""}</small></span>
                  <em className={v.status === "approved" ? "g" : "w"}>{v.status === "approved" ? "Onaylandı" : "Reddedildi"}</em>
                </div>
              ))}
            </>
          )}

          {tab === "sikayet" && (
            <>
              <p className="mu sm" style={{ margin: "0 4px 10px" }}>Ziyaretçilerin profillerin altındaki “Bu profili bildir” ile gönderdiği şikâyetler. Bildirenin kim olduğu gösterilmez.</p>
              {openR.length === 0 && <div className="card mu">Açık şikâyet yok.</div>}
              {openR.map((r) => {
                const u = byId[r.profile_id];
                const same = openR.filter((x) => x.profile_id === r.profile_id).length;
                return (
                  <div key={r.id} className="card">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <span style={{ minWidth: 0 }}><b>{u?.full_name || "—"}</b><small className="mu" style={{ display: "block", fontSize: 12 }}>{dt(r.created_at)}{same > 1 ? ` · bu profil için ${same} açık şikâyet` : ""}</small></span>
                      <em className="w tagx">{REASON[r.reason] || r.reason}</em>
                    </div>
                    {r.details && <p className="sm" style={{ margin: "10px 0 0", whiteSpace: "pre-wrap" }}>{r.details}</p>}
                    <div className="acts">
                      {u?.slug && <a className="btn" href={`/${u.slug}`} target="_blank" rel="noreferrer">Profili aç</a>}
                      {u?.is_published && <button className="btn" onClick={() => closeReport(r, "resolved", true)}>Profili gizle</button>}
                      <button className="btn" onClick={() => closeReport(r, "resolved")}>Çözüldü</button>
                      <button className="btn" onClick={() => closeReport(r, "dismissed")}>Yok say</button>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === "guvenlik" && <MfaSetup sb={sb} ok={(m) => { flash(m); sb.auth.mfa.listFactors().then(({ data }) => setMfaOn(!!(data?.totp || []).find((x) => x.status === "verified"))); }} />}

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
                      {s.goal && <small className="mu">{goals[s.goal] || s.goal}</small>}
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
        .atabs .cnt { font-style: normal; display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 5px; margin-left: 6px; border-radius: 99px; background: #f3c76b; color: #1a1206; font-size: 11px; font-weight: 700; box-sizing: border-box; }
        .mini2 { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 8px; padding: 12px 14px; }
        .mini2 small { display: block; font-size: 12px; color: var(--mu); }
        .mini2 em, .tagx { font-style: normal; font-size: 11px; padding: 3px 8px; border-radius: 99px; height: fit-content; white-space: nowrap; }
        .acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; } .acts .btn { min-height: 38px; padding: 0 12px; flex: 1 1 auto; }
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

function VerifyCard({ v, u, openDoc, review }) {
  const [badge, setBadge] = useState(v.requested_badge || "");
  const [note, setNote] = useState("");
  return (
    <div className="card" style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <span style={{ minWidth: 0 }}><b>{u?.full_name || "—"}</b><small className="mu" style={{ display: "block", fontSize: 12 }}>{u?.email} · {dt(v.created_at)}</small></span>
        {u?.slug && <a className="pill" href={`/${u.slug}`} target="_blank" rel="noreferrer" style={{ height: "fit-content" }}>Profil</a>}
      </div>
      {v.note && <p className="sm" style={{ margin: "10px 0 0", whiteSpace: "pre-wrap" }}>{v.note}</p>}
      {v.requested_badge && <p className="sm mu" style={{ margin: "6px 0 0" }}>İstediği unvan: <b style={{ color: "#f3c76b" }}>{v.requested_badge}</b></p>}
      <button className="btn block" style={{ marginTop: 10 }} onClick={() => openDoc(v)}>Belgeyi aç</button>
      <label className="sm mu" style={{ display: "block", margin: "12px 0 4px" }}>Verilecek unvan etiketi (boş bırakılırsa sadece mavi tik)</label>
      <input value={badge} maxLength={30} onChange={(e) => setBadge(e.target.value)} placeholder="Örn. IFBB Pro" style={{ width: "100%", boxSizing: "border-box" }} />
      <label className="sm mu" style={{ display: "block", margin: "10px 0 4px" }}>Reddedersen sebebi (üye görür)</label>
      <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Örn. Belge okunmuyor, daha net bir fotoğraf yükle" style={{ width: "100%", boxSizing: "border-box" }} />
      <div className="two" style={{ marginTop: 12 }}>
        <button className="btn" onClick={() => review(v, false, null, note.trim())}>Reddet</button>
        <button className="btn pri" onClick={() => review(v, true, badge.trim(), null)}>Onayla</button>
      </div>
    </div>
  );
}

function ApproveCard({ u, decide }) {
  const [note, setNote] = useState("");
  const img = publicUrl(u.photo_url);
  return (
    <div className="card" style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 99, background: "var(--sf2)", overflow: "hidden", flex: "none", display: "grid", placeItems: "center", fontWeight: 700 }}>
          {img ? <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (u.full_name || "?").slice(0, 1)}
        </div>
        <span style={{ minWidth: 0 }}>
          <b style={{ fontSize: 17 }}>{u.full_name}</b>
          <small className="mu" style={{ display: "block", fontSize: 12 }}>{[roles[u.role] || u.role, u.branch, u.city].filter(Boolean).join(" · ")}</small>
          <small className="mu" style={{ display: "block", fontSize: 12 }}>{u.email} · {dt(u.profile_created_at || u.created_at)}</small>
        </span>
      </div>
      {u.bio && <p className="sm" style={{ margin: "12px 0 0", whiteSpace: "pre-wrap" }}>{u.bio}</p>}
      <div className="sm mu" style={{ marginTop: 8, display: "grid", gap: 2 }}>
        <span>Link: /{u.slug}</span>
        {u.instagram && <span>Instagram: {u.instagram}</span>}
        <span>{nf(u.packages)} program · {nf(u.students_approved)} öğrenci kartı</span>
        {!u.confirmed && <span style={{ color: "#ffb45c" }}>E-postasını henüz onaylamamış</span>}
      </div>
      <label className="sm mu" style={{ display: "block", margin: "12px 0 4px" }}>Reddedersen sebebi (kişi panelinde görür)</label>
      <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Örn. Profil fotoğrafı başka birine ait görünüyor" style={{ width: "100%", boxSizing: "border-box" }} />
      <div className="two" style={{ marginTop: 12 }}>
        <button className="btn" onClick={() => decide(u, false, note.trim())}>Reddet</button>
        <button className="btn pri" onClick={() => decide(u, true)}>Onayla ve yayınla</button>
      </div>
    </div>
  );
}
