"use client";
import { useEffect, useMemo, useState } from "react";
import { getSupabase, slugify } from "@/lib/supabase";
import { brand, branches, placements, roles } from "@/config/brand";
import ProfileView from "@/components/profile/ProfileView";

const CONSENT =
  "ActiWay'in üyelik ve profil hakkında benimle telefon, SMS, WhatsApp ve e-posta yoluyla iletişime geçmesine izin veriyorum.";
const EMPTY_C = { name: "", category: "", event_date: "", placement: "1", location: "" };
const EMPTY_S = { name: "", discount_code: "" };

export default function Onizle() {
  const [f, setF] = useState({ full_name: "", role: "athlete", branch: "Klasik Fizik", city: "", bio: "", instagram: "" });
  const [photo, setPhoto] = useState(null);
  const [comps, setComps] = useState([{ ...EMPTY_C }]);
  const [spons, setSpons] = useState([{ ...EMPTY_S }]);
  const [contact, setContact] = useState({ phone: "", email: "", consent: false, hp: "" });
  const [view, setView] = useState("form"); // mobilde: form | preview
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const setRow = (list, setList, i, k) => (e) => setList(list.map((r, j) => (j === i ? { ...r, [k]: e.target.value } : r)));

  const preview = useMemo(() => {
    const profile = {
      id: "preview",
      slug: slugify(f.full_name) || "profilin",
      full_name: f.full_name.trim() || "Adın Soyadın",
      role: f.role,
      branch: f.branch,
      city: f.city.trim(),
      bio: f.bio.trim() || "Kendini birkaç cümleyle anlat: kaç yıldır bu sporu yapıyorsun, hedeflerin neler?",
      photo_url: photo,
      is_verified: false,
      badge: null,
      phone_public: contact.phone.trim() || null,
      instagram: f.instagram.trim() || null,
    };
    const competitions = comps
      .filter((c) => c.name.trim())
      .map((c, i) => ({ id: `c${i}`, name: c.name.trim(), category: c.category.trim() || null, event_date: c.event_date || null, placement: c.placement, location: c.location.trim() || null, description: null, sponsor_names: [] }));
    const sponsors = spons
      .filter((s) => s.name.trim())
      .map((s, i) => ({ id: `s${i}`, name: s.name.trim(), discount_code: s.discount_code.trim() || null }));
    return { profile, competitions, sponsors };
  }, [f, photo, comps, spons, contact.phone]);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!f.full_name.trim()) return setErr("Adınızı yazın.");
    if (!contact.phone.trim() && !contact.email.trim()) return setErr("Telefon veya e-posta adresinizden en az birini yazın.");
    if (!contact.consent) return setErr("Devam etmek için iletişim iznini onaylayın.");
    setBusy(true);
    const draft = {
      profile: { full_name: f.full_name.trim(), role: f.role, branch: f.branch, city: f.city.trim(), bio: f.bio.trim(), instagram: f.instagram.trim(), phone_public: contact.phone.trim() },
      competitions: preview.competitions.map(({ id, ...c }) => c),
      sponsors: preview.sponsors.map(({ id, ...s }) => s),
    };
    try { localStorage.setItem("aw-draft", JSON.stringify(draft)); } catch {}
    if (!contact.hp) {
      const { error } = await getSupabase().from("leads").insert({
        full_name: f.full_name.trim(),
        phone: contact.phone.trim() || null,
        email: contact.email.trim() || null,
        role: f.role,
        branch: f.branch,
        city: f.city.trim() || null,
        data: { bio: draft.profile.bio, instagram: draft.profile.instagram, competitions: draft.competitions, sponsors: draft.sponsors },
        consent_contact: true,
        consent_text: CONSENT,
        source: "onizle",
      });
      if (error) { setBusy(false); return setErr("Kaydedilemedi, lütfen tekrar deneyin. (" + error.message + ")"); }
    }
    setBusy(false);
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const signupHref = `/giris?kayit=1${contact.email.trim() ? `&email=${encodeURIComponent(contact.email.trim())}` : ""}`;

  return (
    <main className="oz">
      <style>{CSS}</style>
      <header className="top" style={{ maxWidth: 1100, margin: "0 auto", padding: "16px 18px" }}>
        <a className="logo" href="/">{brand.name}</a>
        <a className="pill" href="/giris">Giriş yap</a>
      </header>

      <div className="oz-head">
        <h1>Profilini 1 dakikada gör</h1>
        <p className="mu">Bilgilerini yaz, kartını okutanların göreceği profil sağda canlı oluşsun. Beğenirsen tek tıkla senin olsun.</p>
      </div>

      {done ? (
        <section className="card oz-done">
          <h2>Harika, profilin hazır!</h2>
          <p className="mu">Bilgilerin bize ulaştı. Profilini yayına almak için şimdi ücretsiz hesabını oluştur; yazdıkların hesabına otomatik aktarılacak.</p>
          <a className="btn pri block" href={signupHref}>Hesabımı oluştur</a>
          <p className="note">Hesap oluşturmazsan ekibimiz kısa süre içinde seninle iletişime geçecek.</p>
          <button className="btn block" onClick={() => setDone(false)}>Önizlemeye dön</button>
        </section>
      ) : (
        <>
          <div className="seg oz-seg">
            <button className={view === "form" ? "on" : ""} onClick={() => setView("form")}>Bilgilerim</button>
            <button className={view === "preview" ? "on" : ""} onClick={() => setView("preview")}>Önizleme</button>
          </div>

          <div className="oz-grid">
            <form className={`oz-form ${view === "form" ? "" : "hide-m"}`} onSubmit={submit}>
              <section className="card">
                <h2>Seni tanıyalım</h2>
                <div className="form">
                  <div className="fl"><label htmlFor="o-ph">Profil fotoğrafı</label>
                    <input id="o-ph" type="file" accept="image/*" onChange={(e) => { const x = e.target.files?.[0]; if (x) setPhoto(URL.createObjectURL(x)); }} />
                    <span className="sm mu">Fotoğraf sadece senin ekranında görünür, kaydedilmez.</span></div>
                  <div className="fl"><label htmlFor="o-n">Ad soyad *</label><input id="o-n" required value={f.full_name} onChange={set("full_name")} /></div>
                  <div className="two">
                    <div className="fl"><label htmlFor="o-r">Rol</label>
                      <select id="o-r" value={f.role} onChange={set("role")}>{Object.entries(roles).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                    <div className="fl"><label htmlFor="o-b">Branş</label>
                      <select id="o-b" value={f.branch} onChange={set("branch")}>{branches.map((b) => <option key={b}>{b}</option>)}</select></div>
                  </div>
                  <div className="two">
                    <div className="fl"><label htmlFor="o-c">Şehir</label><input id="o-c" value={f.city} onChange={set("city")} /></div>
                    <div className="fl"><label htmlFor="o-i">Instagram</label><input id="o-i" placeholder="kullaniciadi" value={f.instagram} onChange={set("instagram")} /></div>
                  </div>
                  <div className="fl"><label htmlFor="o-bio">Kısaca kendin</label><textarea id="o-bio" maxLength={600} value={f.bio} onChange={set("bio")} /></div>
                </div>
              </section>

              <section className="card">
                <h2>Müsabakaların</h2>
                {comps.map((c, i) => (
                  <div className="form oz-row" key={i}>
                    <div className="fl"><label htmlFor={`o-cn${i}`}>Müsabaka adı</label><input id={`o-cn${i}`} placeholder="EMPRO Classic" value={c.name} onChange={setRow(comps, setComps, i, "name")} /></div>
                    <div className="two">
                      <div className="fl"><label htmlFor={`o-cc${i}`}>Kategori</label><input id={`o-cc${i}`} placeholder="Classic Physique" value={c.category} onChange={setRow(comps, setComps, i, "category")} /></div>
                      <div className="fl"><label htmlFor={`o-cp${i}`}>Derece</label>
                        <select id={`o-cp${i}`} value={c.placement} onChange={setRow(comps, setComps, i, "placement")}>{Object.entries(placements).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
                    </div>
                    <div className="two">
                      <div className="fl"><label htmlFor={`o-cd${i}`}>Tarih</label><input id={`o-cd${i}`} type="date" value={c.event_date} onChange={setRow(comps, setComps, i, "event_date")} /></div>
                      <div className="fl"><label htmlFor={`o-cl${i}`}>Yer</label><input id={`o-cl${i}`} placeholder="İstanbul" value={c.location} onChange={setRow(comps, setComps, i, "location")} /></div>
                    </div>
                  </div>
                ))}
                {comps.length < 3 && <button type="button" className="btn block" onClick={() => setComps([...comps, { ...EMPTY_C }])}>+ Bir müsabaka daha</button>}
              </section>

              <section className="card">
                <h2>Sponsorların</h2>
                {spons.map((s, i) => (
                  <div className="two oz-row" key={i}>
                    <div className="fl"><label htmlFor={`o-sn${i}`}>Sponsor adı</label><input id={`o-sn${i}`} value={s.name} onChange={setRow(spons, setSpons, i, "name")} /></div>
                    <div className="fl"><label htmlFor={`o-sc${i}`}>İndirim kodu</label><input id={`o-sc${i}`} value={s.discount_code} onChange={setRow(spons, setSpons, i, "discount_code")} /></div>
                  </div>
                ))}
                {spons.length < 3 && <button type="button" className="btn block" onClick={() => setSpons([...spons, { ...EMPTY_S }])}>+ Bir sponsor daha</button>}
              </section>

              <section className="card">
                <h2>Bu profil senin olsun</h2>
                <div className="form">
                  <div className="two">
                    <div className="fl"><label htmlFor="o-tel">Telefon</label><input id="o-tel" type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
                    <div className="fl"><label htmlFor="o-em">E-posta</label><input id="o-em" type="email" autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
                  </div>
                  <input aria-hidden="true" tabIndex={-1} autoComplete="off" className="hp" value={contact.hp} onChange={(e) => setContact({ ...contact, hp: e.target.value })} />
                  <label className="consent">
                    <input type="checkbox" checked={contact.consent} onChange={(e) => setContact({ ...contact, consent: e.target.checked })} />
                    <span>{CONSENT}</span>
                  </label>
                  <details className="sm mu">
                    <summary style={{ cursor: "pointer" }}>Kişisel verilerin nasıl kullanılır?</summary>
                    <p>Bu formda yazdığın ad, iletişim, branş, şehir ve profil bilgileri yalnızca ActiWay üyeliği hakkında seninle iletişime geçmek ve profilini hazırlamak için kullanılır; satılmaz ve reklam amacıyla üçüncü kişilerle paylaşılmaz. Fotoğrafın sunucularımıza yüklenmez. İznini istediğin zaman geri alabilir, bilgilerinin silinmesini isteyebilirsin. Ayrıntılar: <a href="/kvkk" target="_blank" style={{ color: "inherit" }}>KVKK Aydınlatma Metni</a>.</p>
                  </details>
                  <button className="btn pri" disabled={busy}>{busy ? "Kaydediliyor…" : "Profilimi ayır"}</button>
                  {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
                </div>
              </section>
              <button type="button" className="btn block show-m" onClick={() => { setView("preview"); window.scrollTo({ top: 0 }); }}>Önizlemeyi gör →</button>
            </form>

            <div className={`oz-prev ${view === "preview" ? "" : "hide-m"}`}>
              <div className="phone" aria-label="Profil önizlemesi">
                <div className="screen">
                  <ProfileView embedded profile={preview.profile} competitions={preview.competitions} photos={[]} sponsors={preview.sponsors} certificates={[]} packages={[]} availability={[]} />
                </div>
              </div>
              <p className="note" style={{ textAlign: "center" }}>Kartını okutanlar profilini böyle görecek.</p>
              <button type="button" className="btn pri block show-m" onClick={() => { setView("form"); setTimeout(() => document.getElementById("o-tel")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50); }}>Bu profil benim olsun</button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}

const CSS = `
.oz { min-height: 100vh; padding-bottom: 40px; }
.oz-head { max-width: 1100px; margin: 0 auto; padding: 0 18px 8px; }
.oz-head h1 { font-size: clamp(32px, 7vw, 46px); }
.oz-head p { max-width: 52ch; margin: 10px 0 16px; }
.oz-grid { max-width: 1100px; margin: 0 auto; padding: 0 14px; display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 28px; align-items: start; }
.oz-form .card h2 { font-size: 22px; }
.oz-row { padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--ln); }
.oz-prev { position: sticky; top: 16px; }
.phone { width: 360px; max-width: 100%; height: min(740px, calc(100vh - 80px)); margin: 0 auto; border-radius: 46px; border: 10px solid #1c1c1e; box-shadow: 0 0 0 1px #333, 0 30px 60px rgba(0,0,0,.6); background: #000; overflow: hidden; transform: translateZ(0); position: relative; }
.phone .screen { height: 100%; overflow-y: auto; scrollbar-width: none; }
.phone .screen::-webkit-scrollbar { display: none; }
.phone .wrap { padding: 10px 10px 100px !important; }
.phone .tabbar { width: calc(100% - 16px) !important; bottom: 10px !important; }
.phone .toast { bottom: 90px !important; }
.seg { display: flex; background: var(--sf2); border: 1px solid var(--ln); border-radius: 16px; padding: 4px; }
.seg button { flex: 1; min-height: 42px; border: 0; background: none; border-radius: 12px; color: var(--mu2); font-weight: 600; cursor: pointer; }
.seg button.on { background: #fff; color: #000; }
.oz-seg { display: none; max-width: 480px; margin: 0 auto 12px; }
.show-m { display: none !important; }
.consent { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; color: var(--mu2); cursor: pointer; }
.consent input { width: 20px; height: 20px; margin-top: 2px; accent-color: #fff; flex: none; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.oz-done { max-width: 480px; margin: 10px auto; }
@media (max-width: 899px) {
  .oz-grid { grid-template-columns: minmax(0, 1fr); max-width: 480px; }
  .oz-seg { display: flex; margin: 0 14px 12px; }
  .hide-m { display: none; }
  .show-m { display: flex !important; margin-top: 12px; }
  .oz-prev { position: static; }
  .phone { height: 680px; }
}
`;
