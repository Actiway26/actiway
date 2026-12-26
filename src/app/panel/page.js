"use client";
import { useEffect, useState } from "react";
import { getSupabase, publicUrl, slugify, RESERVED, formatDate } from "@/lib/supabase";
import { audiences, brand, branches, placements, roles } from "@/config/brand";
import SiteNav from "@/components/SiteNav";
import { ListEditor, AvailabilityEditor } from "@/components/panel/Extras";
import PasswordCard from "@/components/panel/PasswordCard";
import Students from "@/components/panel/Students";
import SponsorSlot from "@/components/panel/SponsorSlot";
import ProfileStats from "@/components/panel/ProfileStats";
import Verification from "@/components/panel/Verification";

const EMPTY = { full_name: "", slug: "", role: "athlete", branch: "Fitness", city: "", bio: "", phone_public: "", instagram: "", email_public: "", audiences: [] };
const EMPTY_C = { name: "", category: "", event_date: "", location: "", placement: "1", description: "", sponsors: "" };

// Fotoğrafı yüklemeden önce küçültür (en uzun kenar 1400 px)
function shrink(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => { URL.revokeObjectURL(url); resolve(b); }, "image/jpeg", 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}

export default function Panel() {
  const sb = getSupabase();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [exists, setExists] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [comps, setComps] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [c, setC] = useState(EMPTY_C);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [vmode, setVmode] = useState("competitions");
  const [slotUntil, setSlotUntil] = useState(null);
  const [appr, setAppr] = useState(null);
  const [show, setShow] = useState({ show_views: true, show_interest: true });
  const [birthYear, setBirthYear] = useState("");

  useEffect(() => {
    sb.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user;
      if (!u) { window.location.href = "/giris"; return; }
      setUser(u);
      sb.rpc("is_admin").then(async ({ data: a }) => {
        if (a) return setIsAdmin(true);
        const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aal?.currentLevel === "aal1" && aal?.nextLevel === "aal2") setIsAdmin(true);
      });
      await loadAll(u.id);
      setReady(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadAll(uid) {
    const { data: p } = await sb.from("profiles").select("*").eq("id", uid).maybeSingle();
    if (p) {
      setExists(true);
      setPhoto(p.photo_url);
      setVmode(p.vitrin_mode || "competitions");
      setSlotUntil(p.sponsor_slot_until || null);
      setAppr({ status: p.approval_status || "approved", note: p.review_note || "", pub: !!p.is_published });
      setShow({ show_views: p.show_views !== false, show_interest: p.show_interest !== false });
      sb.from("profile_private").select("birth_year").eq("profile_id", uid).maybeSingle().then(({ data: pp }) => setBirthYear(pp?.birth_year ? String(pp.birth_year) : ""));
      setF({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, p[k] ?? ""])) });
      const [{ data: cs }, { data: ph }] = await Promise.all([
        sb.from("competitions").select("*").eq("profile_id", uid).order("event_date", { ascending: false }),
        sb.from("competition_photos").select("*").eq("profile_id", uid).order("sort_order"),
      ]);
      setComps(cs || []);
      setPhotos(ph || []);
    } else {
      // Önizleme sayfasında doldurulan taslak varsa formu onunla doldur
      try {
        const d = JSON.parse(localStorage.getItem("aw-draft") || "null");
        if (d?.profile) setF((cur) => ({ ...cur, ...Object.fromEntries(Object.entries(d.profile).filter(([k, v]) => k in EMPTY && v)) }));
      } catch {}
    }
  }

  async function importDraft(uid) {
    let d = null;
    try { d = JSON.parse(localStorage.getItem("aw-draft") || "null"); } catch {}
    if (!d) return;
    if (d.competitions?.length) await sb.from("competitions").insert(d.competitions.map((c) => ({ ...c, profile_id: uid })));
    if (d.sponsors?.length) await sb.from("sponsors").insert(d.sponsors.map((s, i) => ({ ...s, profile_id: uid, sort_order: i })));
    try { localStorage.removeItem("aw-draft"); } catch {}
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setCc = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const flash = (m) => { setErr(""); setMsg(m); setTimeout(() => setMsg(""), 3500); };

  async function saveProfile(e) {
    e.preventDefault();
    setErr("");
    const slug = slugify(f.slug || f.full_name);
    if (slug.length < 3) return setErr("Kısa link en az 3 karakter olmalı.");
    if (RESERVED.includes(slug)) return setErr("Bu kısa link kullanılamaz, başka bir tane seçin.");
    setBusy(true);
    const row = { ...f, slug, id: user.id };
    const { error } = exists
      ? await sb.from("profiles").update(row).eq("id", user.id)
      : await sb.from("profiles").insert(row);
    setBusy(false);
    if (error) {
      if (error.code === "23505") return setErr("Bu kısa link başkası tarafından alınmış.");
      return setErr("Kaydedilemedi: " + error.message);
    }
    if (birthYear !== "" || exists) {
      const by = birthYear ? Number(birthYear) : null;
      const { error: be } = await sb.from("profile_private").upsert({ profile_id: user.id, birth_year: by });
      if (be) setErr("Doğum yılı kaydedilemedi; geçerli bir yıl yazın.");
    }
    setF({ ...f, slug });
    if (!exists) { await importDraft(user.id); await loadAll(user.id); }
    setExists(true);
    flash("Profil kaydedildi.");
  }

  async function uploadAvatar(e) {
    const file = e.target.files?.[0];
    if (!file || !exists) return;
    setBusy(true);
    const blob = await shrink(file);
    const path = `${user.id}/avatar-${Date.now()}.jpg`;
    const { error } = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg", upsert: true });
    if (!error) await sb.from("profiles").update({ photo_url: path }).eq("id", user.id);
    setBusy(false);
    if (error) return setErr("Fotoğraf yüklenemedi: " + error.message);
    setPhoto(path);
    flash("Profil fotoğrafı güncellendi.");
  }

  async function addComp(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await sb.from("competitions").insert({
      profile_id: user.id,
      name: c.name.trim(),
      category: c.category.trim() || null,
      event_date: c.event_date || null,
      location: c.location.trim() || null,
      placement: c.placement,
      description: c.description.trim() || null,
      sponsor_names: c.sponsors.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setBusy(false);
    if (error) return setErr("Müsabaka eklenemedi: " + error.message);
    setC(EMPTY_C);
    await loadAll(user.id);
    flash("Müsabaka vitrine eklendi. Şimdi fotoğraflarını ekleyebilirsiniz.");
  }

  async function addPhotos(compId, files) {
    setBusy(true);
    let n = photos.filter((p) => p.competition_id === compId).length;
    for (const file of Array.from(files).slice(0, 10)) {
      const blob = await shrink(file);
      if (!blob) continue;
      const path = `${user.id}/comp-${compId}-${Date.now()}-${n}.jpg`;
      const { error } = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg" });
      if (error) { setErr("Fotoğraf yüklenemedi: " + error.message); break; }
      await sb.from("competition_photos").insert({ competition_id: compId, profile_id: user.id, path, sort_order: n++ });
    }
    setBusy(false);
    await loadAll(user.id);
    flash("Fotoğraflar eklendi.");
  }

  async function delComp(comp) {
    if (!window.confirm(`"${comp.name}" vitrinden silinsin mi? Bu geri alınamaz.`)) return;
    const paths = photos.filter((p) => p.competition_id === comp.id).map((p) => p.path);
    if (paths.length) await sb.storage.from("avatars").remove(paths);
    const { error } = await sb.from("competitions").delete().eq("id", comp.id);
    if (error) return setErr("Silinemedi: " + error.message);
    await loadAll(user.id);
    flash("Müsabaka silindi.");
  }

  async function signOut() {
    await sb.auth.signOut();
    window.location.href = "/";
  }

  if (!ready) return <main className="wrap"><p className="mu" style={{ paddingTop: 40 }}>Yükleniyor…</p></main>;

  const filled = [photo, f.bio.length > 60, f.phone_public, f.city, comps.length > 0].filter(Boolean).length;
  const power = Math.round((filled / 5) * 100);

  return (
    <main className="wrap">
      <header className="top">
        <a className="logo" href="/">{brand.name}</a>
        <button className="pill" style={{ border: 0, cursor: "pointer" }} onClick={signOut}>Çıkış</button>
      </header>
      <h1 style={{ fontSize: 40, margin: "6px 0 4px" }}>Panelim</h1>
      <p className="mu" style={{ marginTop: 0 }}>{user.email}</p>
      {isAdmin && (
        <a className="btn pri block" href="/admin" style={{ marginBottom: 14 }}>Admin paneli</a>
      )}

      {exists && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><b>Profil gücü</b><b>{power}%</b></div>
          <div style={{ height: 10, borderRadius: 99, background: "var(--sf2)", overflow: "hidden", margin: "8px 0" }}>
            <i style={{ display: "block", height: "100%", width: power + "%", background: "var(--grad)" }} />
          </div>
          {appr?.pub ? <a className="btn" style={{ width: "100%" }} href={`/${f.slug}`}>Profilimi görüntüle</a>
            : <p className="sm mu" style={{ margin: 0, textAlign: "center" }}>Profilin onaylanınca bu linkte görünecek: /{f.slug}</p>}
        </div>
      )}
      {exists && appr && appr.status === "pending" && (
        <div className="card" style={{ marginBottom: 14, borderColor: "rgba(243,199,107,.35)" }}>
          <b style={{ color: "#f3c76b" }}>Profilin inceleniyor</b>
          <p className="sm mu" style={{ margin: "6px 0 0" }}>Yeni profiller sitede görünmeden önce ekibimiz tarafından kontrol ediliyor. Bu sürede profilini düzenlemeye devam edebilirsin; onaylanınca kendiliğinden yayına girer.</p>
        </div>
      )}
      {exists && appr && appr.status === "rejected" && (
        <div className="card" style={{ marginBottom: 14, borderColor: "rgba(255,123,123,.35)" }}>
          <b style={{ color: "#ff9b9b" }}>Profilin şu an yayında değil</b>
          <p className="sm mu" style={{ margin: "6px 0 10px" }}>{appr.note ? `Not: ${appr.note}. ` : ""}Gerekli düzenlemeleri yaptıktan sonra tekrar incelemeye gönderebilirsin.</p>
          <button className="btn block" onClick={async () => { const { error: re } = await sb.rpc("resubmit_profile"); if (re) return setErr("Gönderilemedi: " + re.message); setAppr({ ...appr, status: "pending", note: "" }); flash("Profilin tekrar incelemeye gönderildi."); }}>Düzenledim, tekrar incelemeye gönder</button>
        </div>
      )}
      {exists && appr && appr.status === "approved" && !appr.pub && (
        <div className="card" style={{ marginBottom: 14 }}>
          <b>Profilin şu an gizli</b>
          <p className="sm mu" style={{ margin: "6px 0 0" }}>Profilin geçici olarak yayından kaldırıldı. Bilgi için bizimle iletişime geçebilirsin.</p>
        </div>
      )}
      {exists && <Verification sb={sb} uid={user.id} ok={flash} fail={setErr} />}
      {exists && <ProfileStats sb={sb} uid={user.id} showViews={show.show_views} showInterest={show.show_interest} onChange={(k, v) => setShow({ ...show, [k]: v })} ok={flash} fail={setErr} />}

      {(msg || err) && (
        <div role="status" onClick={() => { setMsg(""); setErr(""); }}
          style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: "calc(84px + env(safe-area-inset-bottom, 0px))", zIndex: 40, maxWidth: "92vw", padding: "12px 16px", borderRadius: 14, fontWeight: 600, background: err ? "#3a1512" : "#fff", color: err ? "#ff8a80" : "#000", border: err ? "1px solid #ff453a" : 0 }}>
          {err || msg}
        </div>
      )}

      <PasswordCard sb={sb} ok={flash} fail={setErr} />

      <div className="sec"><h2>Profil</h2></div>
      <form className="form" onSubmit={saveProfile}>
        {exists && (
          <div className="fl">
            <label htmlFor="ph">Profil fotoğrafı</label>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span className="av" style={photo ? { backgroundImage: `url(${publicUrl(photo)})` } : undefined} />
              <input id="ph" type="file" accept="image/*" onChange={uploadAvatar} disabled={busy} />
            </div>
          </div>
        )}
        <div className="two">
          <div className="fl"><label htmlFor="fn">Ad soyad</label><input id="fn" required value={f.full_name} onChange={set("full_name")} /></div>
          <div className="fl"><label htmlFor="sl">Kısa link</label><input id="sl" placeholder="emre-kaya" value={f.slug} onChange={set("slug")} /></div>
        </div>
        <div className="two">
          <div className="fl"><label htmlFor="ro">Rol</label>
            <select id="ro" value={f.role} onChange={set("role")}>{Object.entries(roles).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          <div className="fl"><label htmlFor="br">Branş</label>
            <select id="br" value={f.branch} onChange={set("branch")}>{branches.map((b) => <option key={b}>{b}</option>)}</select></div>
        </div>
        <div className="two">
          <div className="fl"><label htmlFor="ci">Şehir</label><input id="ci" value={f.city} onChange={set("city")} /></div>
          <div className="fl"><label htmlFor="pp">WhatsApp numarası</label><input id="pp" inputMode="tel" value={f.phone_public} onChange={set("phone_public")} /></div>
        </div>
        <div className="two">
          <div className="fl"><label htmlFor="ig">Instagram kullanıcı adı</label><input id="ig" value={f.instagram} onChange={set("instagram")} /></div>
          <div className="fl"><label htmlFor="em">Herkese açık e-posta</label><input id="em" type="email" value={f.email_public} onChange={set("email_public")} /></div>
        </div>
        <div className="fl"><label htmlFor="by">Doğum yılı <span className="mu" style={{ fontWeight: 400 }}>(isteğe bağlı, profilde görünmez)</span></label><input id="by" inputMode="numeric" maxLength={4} placeholder="1995" value={birthYear} onChange={(e) => setBirthYear(e.target.value.replace(/\D/g, ""))} /></div>
        <div className="fl"><label htmlFor="bi">Biyografi</label><textarea id="bi" maxLength={1000} value={f.bio} onChange={set("bio")} /></div>
        {f.role !== "athlete" && (
          <div className="fl">
            <label>Kimlerle çalışıyorum <span className="mu" style={{ fontWeight: 400 }}>(en fazla 4)</span></label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {audiences.map((a) => {
                const on = (f.audiences || []).includes(a);
                return (
                  <button type="button" key={a} className="pill" aria-pressed={on}
                    style={{ cursor: "pointer", fontSize: 14, padding: "8px 12px", ...(on ? { background: "#fff", color: "#000" } : {}) }}
                    onClick={() => setF({ ...f, audiences: on ? f.audiences.filter((x) => x !== a) : [...(f.audiences || []), a].slice(0, 4) })}>
                    {on ? "✓ " : ""}{a}
                  </button>
                );
              })}
            </div>
            <span className="sm mu">Profilinizin ilk ekranında görünür; yeni başlayanlara "benimle de çalışabilirsin" mesajı verir.</span>
          </div>
        )}
        <button className="btn pri" disabled={busy}>{exists ? "Kaydet" : "Profilimi oluştur"}</button>
        {f.slug && <p className="note">Profil linkiniz: {typeof window !== "undefined" ? window.location.origin : ""}/{slugify(f.slug || f.full_name)}</p>}
      </form>

      {exists && (
        <>
          <div className="sec"><h2>Vitrin</h2></div>
          <Students sb={sb} uid={user.id} mode={vmode} onMode={setVmode} ok={flash} fail={setErr} />
          {vmode !== "students" && <div className="sec"><h2>Müsabakalarım</h2><span className="sm mu">{comps.length} müsabaka</span></div>}
          {vmode !== "students" && comps.map((cp) => {
            const pl = placements[cp.placement];
            const n = photos.filter((p) => p.competition_id === cp.id).length;
            return (
              <div className="card" key={cp.id} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <b style={{ fontSize: 17 }}>{cp.name}</b>
                    <div className="sm mu">{[pl?.label, cp.category, formatDate(cp.event_date), cp.location].filter(Boolean).join(" · ")}</div>
                    <div className="sm mu">{n} fotoğraf</div>
                  </div>
                  <button className="btn" style={{ minHeight: 40, flex: "none" }} onClick={() => delComp(cp)} aria-label="Sil">✕</button>
                </div>
                <label className="btn" style={{ width: "100%", marginTop: 10, position: "relative", overflow: "hidden" }}>
                  Fotoğraf ekle
                  <input type="file" accept="image/*" multiple disabled={busy} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                    onChange={(e) => e.target.files?.length && addPhotos(cp.id, e.target.files)} />
                </label>
              </div>
            );
          })}

          {vmode !== "students" && <details className="card" style={{ marginTop: 10 }}>
            <summary style={{ cursor: "pointer", fontWeight: 700 }}>+ Müsabaka ekle</summary>
            <form className="form" style={{ marginTop: 12 }} onSubmit={addComp}>
              <div className="fl"><label htmlFor="cn">Müsabaka adı</label><input id="cn" required value={c.name} onChange={setCc("name")} placeholder="EMPRO Classic" /></div>
              <div className="two">
                <div className="fl"><label htmlFor="cc">Kategori</label><input id="cc" value={c.category} onChange={setCc("category")} placeholder="Classic Physique" /></div>
                <div className="fl"><label htmlFor="cp">Derece</label>
                  <select id="cp" value={c.placement} onChange={setCc("placement")}>{Object.entries(placements).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
              </div>
              <div className="two">
                <div className="fl"><label htmlFor="cd">Tarih</label><input id="cd" type="date" value={c.event_date} onChange={setCc("event_date")} /></div>
                <div className="fl"><label htmlFor="cl">Yer</label><input id="cl" value={c.location} onChange={setCc("location")} placeholder="İstanbul, Türkiye" /></div>
              </div>
              <div className="fl"><label htmlFor="ct">Açıklama</label><textarea id="ct" maxLength={1000} value={c.description} onChange={setCc("description")} /></div>
              <div className="fl"><label htmlFor="cs">Sponsorlar (virgülle ayırın)</label><input id="cs" value={c.sponsors} onChange={setCc("sponsors")} /></div>
              <button className="btn pri" disabled={busy}>Vitrine ekle</button>
            </form>
          </details>}

          <div className="sec"><h2>Profil bölümleri</h2></div>
          <SponsorSlot sb={sb} uid={user.id} until={slotUntil} ok={flash} fail={setErr} />
          <ListEditor sb={sb} uid={user.id} table="sponsors" title="Sponsorlar" ok={flash} fail={setErr}
            fields={[{ k: "name", label: "Sponsor adı", required: true }, { k: "discount_code", label: "İndirim kodu (varsa)", ph: "EMRE10" }, { k: "url", label: "Web sitesi (varsa)", type: "url", ph: "https://" }]}
            imgField="logo_path" imgLabel="Logo"
            rowTitle={(i) => i.name} rowSub={(i) => (i.discount_code ? `Kod: ${i.discount_code}` : "")}
            toRow={(f) => ({ name: f.name.trim(), discount_code: f.discount_code.trim() || null, url: f.url.trim() || null })} />
          <ListEditor sb={sb} uid={user.id} table="certificates" title="Eğitimler ve sertifikalar" ok={flash} fail={setErr}
            fields={[{ k: "institution", label: "Kurum", required: true, ph: "Sakarya Üniversitesi" }, { k: "title", label: "Unvan / belge", ph: "Beden Eğitimi Öğretmeni" }]}
            imgField="logo_path" imgLabel="Logo"
            rowTitle={(i) => i.institution} rowSub={(i) => i.title || ""}
            toRow={(f) => ({ institution: f.institution.trim(), title: f.title.trim() || null })} />
          <ListEditor sb={sb} uid={user.id} table="packages" title="Programlar ve paketler" order="price_kurus" ok={flash} fail={setErr}
            fields={[
              { k: "title", label: "Program adı", required: true, ph: "3 Aylık Program" },
              { k: "description", label: "Açıklama", type: "textarea" },
              { k: "price", label: "Fiyat (TL)", type: "number", required: true, inputMode: "numeric" },
              { k: "max_installments", label: "Azami taksit", type: "select", def: "1", options: [["1", "Tek çekim"], ["3", "3 taksit"], ["6", "6 taksit"], ["9", "9 taksit"], ["12", "12 taksit"]] },
              { k: "package_type", label: "Tür", type: "select", def: "online_training", options: [["online_training", "Online eğitim"], ["coaching", "Koçluk"], ["gym_membership", "Salon üyeliği"], ["other", "Diğer"]] },
            ]}
            imgField="image_path" imgLabel="Görsel"
            rowTitle={(i) => i.title} rowSub={(i) => `${new Intl.NumberFormat("tr-TR").format(i.price_kurus / 100)} TL${i.max_installments > 1 ? ` · ${i.max_installments} taksit` : ""}`}
            toRow={(f) => ({ title: f.title.trim(), description: f.description.trim() || null, price_kurus: Math.round(Number(f.price) * 100), max_installments: Number(f.max_installments), package_type: f.package_type })} />
          <AvailabilityEditor sb={sb} uid={user.id} ok={flash} fail={setErr} />
        </>
      )}
    <SiteNav active="panel" />
    </main>
  );
}
