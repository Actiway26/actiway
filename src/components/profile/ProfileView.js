"use client";
import { useEffect, useMemo, useState } from "react";
import { brand, placements, roles } from "@/config/brand";
import { publicUrl, formatDate, getSupabase } from "@/lib/supabase";
import Carousel from "@/components/Carousel";
import StudentCard from "@/components/students/StudentCard";
import AdSlot from "@/components/AdSlot";
import SponsorBanner from "./SponsorBanner";
import TabBar from "./TabBar";
import QR from "./QR";
import { Icon, Verified } from "./icons";
import ReportProfile from "@/components/ReportProfile";

const tl = (kurus) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(kurus / 100) + " TL";
const nf = (n) => new Intl.NumberFormat("tr-TR").format(n);
const initials = (n) => (n || "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const DSHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

function waLink(phone, text) {
  let d = (phone || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "90" + d.slice(1);
  if (d.length === 10) d = "90" + d;
  if (!d) return null;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export default function ProfileView({ profile: p, competitions, photos, sponsors, certificates, packages, availability, students = [], studentPhotos = [], sponsorBanner = null, counts = null, embedded = false }) {
  const slotOn = !!(sponsorBanner && p.sponsor_slot_until && p.sponsor_slot_until >= new Date().toISOString().slice(0, 10));
  const [origin, setOrigin] = useState("");
  const [toast, setToast] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  // Ziyaret sayacı: aynı tarayıcı günde bir kez sayılır; kim olduğu kaydedilmez
  const dayKey = (k) => `aw-${k}-${p.id}-${new Date().toISOString().slice(0, 10)}`;
  const track = (k) => {
    if (embedded) return;
    try { if (localStorage.getItem(dayKey(k))) return; localStorage.setItem(dayKey(k), "1"); } catch {}
    getSupabase().rpc("track_profile", { p_profile: p.id, p_kind: k }).then(() => {});
  };
  useEffect(() => { track("view"); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [p.id]);
  const interest = () => track("interest");
  const url = `${origin}/${p.slug}`;
  const say = (t) => { setToast(t); setTimeout(() => setToast(""), 2200); };

  const vm = p.vitrin_mode || "competitions";
  const showComps = vm !== "students" && competitions.length > 0;
  const showStu = vm !== "competitions" && students.length > 0;
  const [vview, setVview] = useState(null);
  const isCoach = p.role === "coach" || p.role === "gym";
  const vcur = vview || (showComps && !(isCoach && showStu) ? "comps" : "stu");

  const tabs = useMemo(() => {
    const t = [{ key: "profil", label: "Profil", icon: "user" }];
    if (showComps || showStu) t.push({ key: "vitrin", label: "Vitrin", icon: "trophy" });
    if (packages.length) t.push({ key: "programlar", label: "Programlar", icon: "bag" });
    if (availability.length) t.push({ key: "randevu", label: "Randevu", icon: "calendar" });
    t.push({ key: "paylas", label: "Paylaş", icon: "qr" });
    return t;
  }, [showComps, showStu, packages.length, availability.length]);

  const [tab, setTab] = useState("profil");
  useEffect(() => {
    if (embedded) { if (!tabs.some((t) => t.key === tab)) setTab("profil"); return; }
    const read = () => {
      const h = window.location.hash.slice(1);
      setTab(tabs.some((t) => t.key === h) ? h : "profil");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs, embedded]);
  const go = (k) => {
    setTab(k);
    if (embedded) return;
    history.replaceState(null, "", k === "profil" ? window.location.pathname : `#${k}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const photo = publicUrl(p.photo_url);
  const wa = waLink(p.phone_public, `Merhaba ${p.full_name}, ${brand.name} profilinizden ulaşıyorum.`);
  const titles = useMemo(() => {
    const wins = competitions
      .filter((c) => c.placement === "1")
      .map((c) => [c.name, c.category, c.event_date?.slice(0, 4)].filter(Boolean).join(" "));
    if (wins.length) return wins;
    const rest = competitions.slice(0, 5).map((c) => `${placements[c.placement]?.label || ""} · ${c.name}`);
    return rest.length ? rest : [roles[p.role], p.branch].filter(Boolean);
  }, [competitions, p.role, p.branch]);

  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); say(msg); } catch { say(text); }
  }

  return (
    <main className="wrap" style={{ paddingTop: 14 }}>
      <style>{CSS}</style>

      {tab === "profil" && (
        <>
          <section className="card">
            <div className="hero-photo">
              {photo
                ? <img src={photo} alt={p.full_name} /> /* eslint-disable-line @next/next/no-img-element */
                : <div className="mono">{initials(p.full_name)}</div>}
            </div>

            <div className="ticker" aria-label="Unvanlar">
              <div className="track">
                {[0, 1].map((k) => (
                  <div className="set" key={k} aria-hidden={k === 1}>
                    {p.badge && <span className="tk gold">{p.badge}</span>}
                    {titles.map((t, i) => <span className="tk" key={i}><i />{t}</span>)}
                  </div>
                ))}
              </div>
            </div>

            <h1 className="name">{p.full_name}{p.is_verified && <Verified />}</h1>
            {p.bio && <p className="bio">{p.bio}</p>}
            {(counts?.views > 0 || counts?.interest > 0) && (
              <div className="cnt">
                {counts.views > 0 && <span><b>{nf(counts.views)}</b> görüntülenme</span>}
                {counts.interest > 0 && <span><b>{nf(counts.interest)}</b> kişi program sordu</span>}
              </div>
            )}
            {(p.city || p.branch) && (
              <p className="loc">{[p.branch, p.city].filter(Boolean).join(" · ")}</p>
            )}
            {p.audiences?.length > 0 && (
              <div className="aud">
                <div className="sm mu" style={{ marginBottom: 8 }}>Kimlerle çalışıyorum</div>
                <div className="chips" style={{ marginTop: 0 }}>{p.audiences.map((a) => <span className="pill" key={a}>{a}</span>)}</div>
              </div>
            )}
            <a className="btn block" href={`/${p.slug}/vcard`}>{Icon.contact}<span>Rehbere Kaydet</span></a>
          </section>

          {slotOn && <SponsorBanner profileId={p.id} b={sponsorBanner} embedded={embedded} />}

          {showStu && (
            <>
              <div className="sec"><h2>Öğrenci sonuçları</h2><span className="sm mu">{students.length} öğrenci</span></div>
              {students.slice(0, 2).map((st) => (
                <StudentCard key={st.id} s={st} photos={studentPhotos.filter((x) => x.student_id === st.id).map((x) => publicUrl(x.path))} />
              ))}
              {students.length > 2 && <button className="btn block" style={{ marginBottom: 14 }} onClick={() => { setVview("stu"); go("vitrin"); }}>Tüm öğrencileri gör {Icon.spark}</button>}
            </>
          )}

          {sponsors.length > 0 && (
            <section className="card">
              <h2>Sponsorlar</h2>
              {sponsors.map((s) => {
                const logo = publicUrl(s.logo_path);
                return (
                  <div className="row" key={s.id}>
                    <span className="ico" style={logo ? { backgroundImage: `url(${logo})` } : undefined}>{logo ? "" : initials(s.name)}</span>
                    <span style={{ flex: 1 }}>
                      {s.url ? <a href={s.url} target="_blank" rel="noopener" style={{ textDecoration: "none" }}><b>{s.name}</b></a> : <b>{s.name}</b>}
                      {s.discount_code && <span className="sub">Kod: {s.discount_code}</span>}
                    </span>
                    {s.discount_code && (
                      <button className="iconbtn" aria-label={`${s.name} indirim kodunu kopyala`}
                        onClick={() => copy(s.discount_code, `${s.discount_code} kopyalandı`)}>
                        {Icon.copy}
                      </button>
                    )}
                  </div>
                );
              })}
              {p.phone_public && (
                <a className="btn block" style={{ marginTop: 12 }}
                  href={waLink(p.phone_public, `Merhaba ${p.full_name}, ${brand.name} profilinizi gördüm, sponsorluk hakkında görüşmek isterim.`)}>
                  Sponsorluk Talebinde Bulun {Icon.spark}
                </a>
              )}
            </section>
          )}

          {certificates.length > 0 && (
            <section className="card">
              <h2>Eğitimlerim ve Sertifikalarım</h2>
              {certificates.map((c) => {
                const logo = publicUrl(c.logo_path);
                return (
                  <div className="row" key={c.id}>
                    <span className="ico" style={logo ? { backgroundImage: `url(${logo})` } : undefined}>{logo ? "" : initials(c.institution)}</span>
                    <span style={{ flex: 1 }}>
                      <b>{c.institution}</b>
                      {c.title && <span className="sub">{c.title}</span>}
                    </span>
                  </div>
                );
              })}
            </section>
          )}

          {packages.length > 0 && (
            <section className="card">
              <h2>Programlarım</h2>
              <Programs packages={packages.slice(0, 4)} p={p} onInterest={interest} />
              {packages.length > 4 && <button className="btn block" style={{ marginTop: 12 }} onClick={() => go("programlar")}>Bütün Programları Görüntüle {Icon.spark}</button>}
            </section>
          )}

          {!embedded && !p.ads_off && !slotOn && <AdSlot placement="profil" />}
          <Contact p={p} url={url} wa={wa} />
          {!embedded && p.id && <ReportProfile profileId={p.id} />}
        </>
      )}

      {tab === "vitrin" && showComps && showStu && (
        <div className="vseg" role="tablist" style={{ marginTop: 6 }}>
          {(isCoach ? ["stu", "comps"] : ["comps", "stu"]).map((k) => (
            <button key={k} role="tab" aria-selected={vcur === k} className={vcur === k ? "on" : ""} onClick={() => setVview(k)}>{k === "stu" ? "Öğrencilerim" : "Müsabakalarım"}</button>
          ))}
        </div>
      )}

      {tab === "vitrin" && showStu && vcur === "stu" && (
        <>
          <div className="sec"><h2>Öğrencilerim</h2><span className="sm mu">{students.length} öğrenci</span></div>
          {students.map((st) => (
            <StudentCard key={st.id} s={st} photos={studentPhotos.filter((x) => x.student_id === st.id).map((x) => publicUrl(x.path))} />
          ))}
          <p className="note">Kartlar öğrencilerin kendi onayıyla yayınlanmıştır.</p>
        </>
      )}

      {tab === "vitrin" && showComps && vcur === "comps" && (
        <>
          <div className="sec"><h2>Vitrin</h2><span className="sm mu">{competitions.length} müsabaka</span></div>
          <div className="stats">
            {[[competitions.length, "Müsabaka"], [competitions.filter((c) => c.placement === "1").length, "Şampiyonluk"], [competitions.filter((c) => ["1", "2", "3"].includes(c.placement)).length, "Kürsü"]].map(([v, l]) => (
              <div key={l}><b>{v}</b><span>{l}</span></div>
            ))}
          </div>
          {competitions.map((c) => {
            const pl = placements[c.placement];
            const imgs = photos.filter((x) => x.competition_id === c.id).map((x) => publicUrl(x.path));
            return (
              <section className="card" key={c.id}>
                <Carousel photos={imgs} title={c.name} />
                <div style={{ paddingTop: 14 }}>
                  {pl && <span className="place" style={{ background: pl.bg, color: pl.fg }}>{c.placement === "1" ? "🏆 " : ""}{pl.label}</span>}
                  <h2 style={{ fontSize: 30, margin: "12px 0 2px" }}>{c.name}</h2>
                  {c.category && <div className="mu" style={{ fontSize: 18, fontWeight: 600 }}>({c.category})</div>}
                  {c.description && <p className="bio">{c.description}</p>}
                  <div className="meta">
                    {c.location && <span>{Icon.pin}{c.location}</span>}
                    {c.event_date && <span>{Icon.calendar}{formatDate(c.event_date)}</span>}
                  </div>
                  {c.sponsor_names?.length > 0 && <div className="chips">{c.sponsor_names.map((s) => <span className="pill" key={s}>{s}</span>)}</div>}
                </div>
              </section>
            );
          })}
        </>
      )}

      {tab === "programlar" && (
        <>
          <div className="sec"><h2>Programlar</h2><span className="sm mu">Kartla taksit</span></div>
          <Programs packages={packages} p={p} full onInterest={interest} />
          <p className="note">Online ödeme çok yakında. Şimdilik "Bilgi al" ile doğrudan iletişime geçebilirsiniz.</p>
        </>
      )}

      {tab === "randevu" && <Booking p={p} availability={availability} onInterest={interest} />}

      {tab === "paylas" && (
        <section className="card" style={{ textAlign: "center" }}>
          <h2>Kartım</h2>
          <div style={{ display: "grid", placeItems: "center", margin: "6px 0 18px" }}>
            {origin && <QR text={url} size={240} />}
          </div>
          <p className="mu" style={{ margin: "0 0 14px", wordBreak: "break-all" }}>{url.replace(/^https?:\/\//, "")}</p>
          <div className="two">
            <button className="btn" onClick={() => copy(url, "Link kopyalandı")}>{Icon.copy} Kopyala</button>
            <button className="btn" onClick={() => (navigator.share ? navigator.share({ title: p.full_name, url }).catch(() => {}) : copy(url, "Link kopyalandı"))}>{Icon.share} Paylaş</button>
          </div>
          <a className="btn pri block" style={{ marginTop: 10 }} href={`/${p.slug}/vcard`}>{Icon.contact} Rehbere Kaydet</a>
          <p className="note">NFC kartınıza da bu adres yazılır; telefona dokundurunca bu profil açılır.</p>
        </section>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
      <TabBar tabs={tabs} active={tab} onChange={go} />
    </main>
  );
}

function Programs({ packages, p, full, onInterest }) {
  return (
    <div className="grid2">
      {packages.map((k, i) => {
        const img = publicUrl(k.image_path);
        const n = k.max_installments || 1;
        return (
          <div className="prog" key={k.id}>
            <div className="pimg" style={img ? { backgroundImage: `url(${img})` } : { background: GRADS[i % GRADS.length] }}>
              {!img && <span>{k.title}</span>}
            </div>
            <b>{k.title}</b>
            {k.description && <p>{k.description}</p>}
            <div className="price">{tl(k.price_kurus)}</div>
            {n > 1 && <div className="sm mu">{n} taksit × {tl(Math.round(k.price_kurus / n))}</div>}
            {full && p.phone_public && (
              <a className="btn" style={{ minHeight: 42, marginTop: 10 }} onClick={onInterest}
                href={waLink(p.phone_public, `Merhaba, "${k.title}" programı hakkında bilgi almak istiyorum.`)}>Bilgi al</a>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Booking({ p, availability, onInterest }) {
  const [busy, setBusy] = useState([]);
  const [day, setDay] = useState(null);
  const [sel, setSel] = useState(null);
  const days = useMemo(() => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, i) => { const d = new Date(t); d.setDate(t.getDate() + i + 1); return d; })
      .filter((d) => availability.some((a) => a.weekday === d.getDay()));
  }, [availability]);
  useEffect(() => {
    if (!days.length) return;
    setDay(days[0]);
    const from = days[0].toISOString();
    const to = new Date(days[days.length - 1].getTime() + 86400000).toISOString();
    getSupabase().rpc("busy_slots", { p_trainer: p.id, p_from: from, p_to: to })
      .then(({ data }) => setBusy((data || []).map((x) => new Date(typeof x === "string" ? x : x.busy_slots).getTime())));
  }, [days, p.id]);

  const slots = day ? availability.filter((a) => a.weekday === day.getDay()) : [];
  const at = (d, a) => { const [h, m] = a.start_time.split(":").map(Number); const x = new Date(d); x.setHours(h, m, 0, 0); return x; };
  const loc = { gym: "Salonda", online: "Online", both: "Salon veya online" };

  return (
    <>
      <div className="sec"><h2>Randevu</h2><span className="sm mu">Ders saati seç</span></div>
      <section className="card">
        <div className="days">
          {days.map((d) => (
            <button key={d.toISOString()} className={day && +d === +day ? "on" : ""} onClick={() => { setDay(d); setSel(null); }}>
              <span>{DSHORT[d.getDay()]}</span><b>{d.getDate()}</b><span>{MONTHS[d.getMonth()]}</span>
            </button>
          ))}
        </div>
        <div className="slots">
          {slots.map((a) => {
            const t = at(day, a);
            const taken = busy.includes(t.getTime());
            const on = sel && +sel.t === +t;
            return (
              <button key={a.id} disabled={taken} className={on ? "on" : ""} onClick={() => setSel({ t, a })}>
                {a.start_time.slice(0, 5)}
              </button>
            );
          })}
        </div>
        {sel && (
          <div style={{ marginTop: 14 }}>
            <p className="bio" style={{ margin: "0 0 10px" }}>
              <b>{DAYS[sel.t.getDay()]}, {sel.t.getDate()} {MONTHS[sel.t.getMonth()]} · {sel.a.start_time.slice(0, 5)}</b><br />
              <span className="mu">{sel.a.duration_min} dk · {loc[sel.a.location] || ""}</span>
            </p>
            {p.phone_public && (
              <a className="btn pri block" onClick={onInterest} href={waLink(p.phone_public, `Merhaba, ${DAYS[sel.t.getDay()]} ${sel.t.getDate()} ${MONTHS[sel.t.getMonth()]} saat ${sel.a.start_time.slice(0, 5)} için ders randevusu almak istiyorum.`)}>
                Randevu iste
              </a>
            )}
          </div>
        )}
      </section>
      <p className="note">Online randevu onayı ve ödemeyle birlikte alma çok yakında.</p>
    </>
  );
}

function Contact({ p, url, wa }) {
  const ig = p.instagram ? `https://instagram.com/${p.instagram.replace(/^@/, "")}` : null;
  return (
    <section className="card" style={{ textAlign: "center", padding: "34px 20px" }}>
      <h2 style={{ fontSize: 28, marginBottom: 18 }}>Merak Ettiğin Her Şey<br />İçin Buradayım!</h2>
      {wa && <a className="btn" style={{ borderRadius: 99, padding: "0 24px" }} href={wa}>İletişime Geç {Icon.spark}</a>}
      <div className="socials">
        {ig && <a href={ig} target="_blank" rel="noopener" aria-label="Instagram">{Icon.instagram}</a>}
        {wa && <a href={wa} aria-label="WhatsApp">{Icon.whatsapp}</a>}
        {p.website && <a href={p.website} target="_blank" rel="noopener" aria-label="Web sitesi">{Icon.globe}</a>}
        {p.email_public && <a href={`mailto:${p.email_public}`} aria-label="E-posta">{Icon.mail}</a>}
      </div>
      {url && <div style={{ display: "grid", placeItems: "center", margin: "6px 0 18px" }}><QR text={url} size={150} /></div>}
      <p className="sm mu" style={{ margin: 0 }}>© {new Date().getFullYear()} {brand.name}. Tüm hakları saklıdır.</p>
    </section>
  );
}

const GRADS = [
  "linear-gradient(160deg,#2b2b30,#0f0f10)",
  "radial-gradient(120% 90% at 100% 0,#5b3d12,#141414 70%)",
  "radial-gradient(120% 90% at 0 0,#123c3a,#141414 70%)",
  "radial-gradient(120% 90% at 50% 0,#33215c,#141414 70%)",
];

const CSS = `
.hero-photo { aspect-ratio: 4/5; border-radius: 20px; overflow: hidden; background: var(--sf2); position: relative; }
.hero-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hero-photo .mono { position: absolute; inset: 0; display: grid; place-items: center; font-size: 110px; font-weight: 800; color: rgba(255,255,255,.12); }
.ticker { margin: 16px -20px 0; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
.ticker .track { display: flex; width: max-content; animation: tick 32s linear infinite; }
.ticker .set { display: flex; gap: 8px; padding-right: 8px; }
.tk { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; padding: 9px 14px; border-radius: 12px; background: var(--sf2); border: 1px solid var(--ln); font-size: 14px; font-weight: 600; }
.tk i { width: 6px; height: 6px; border-radius: 99px; background: #fff; }
.tk.gold { background: linear-gradient(135deg, #b8862f, #e6bd6b); color: #1a1205; border: 0; }
@keyframes tick { to { transform: translateX(-50%); } }
.name { display: flex; align-items: center; gap: 10px; font-size: clamp(30px, 8.5vw, 36px); margin: 20px 0 10px; }
.bio { color: var(--mu2); white-space: pre-line; margin: 0 0 14px; }
.loc { color: var(--mu); margin: 0 0 18px; }
.stats { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 8px; margin-bottom: 14px; }
.stats div { background: var(--sf); border: 1px solid var(--ln); border-radius: 20px; padding: 14px 6px; text-align: center; }
.stats b { display: block; font-size: 28px; }
.stats span { font-size: 12px; color: var(--mu); }
.place { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 13px; padding: 6px 12px; border-radius: 99px; }
.meta { display: flex; gap: 16px; flex-wrap: wrap; color: var(--mu); font-size: 14px; }
.meta span { display: inline-flex; align-items: center; gap: 6px; }
.meta svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 1.8; }
.chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px; }
.btn svg { width: 18px; height: 18px; stroke: currentColor; fill: none; stroke-width: 1.8; }
.grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.prog { background: var(--sf2); border: 1px solid var(--ln); border-radius: 20px; padding: 10px 10px 14px; display: flex; flex-direction: column; }
.prog .pimg { aspect-ratio: 3/4; border-radius: 14px; background-size: cover; background-position: center; display: grid; place-items: end start; padding: 12px; margin-bottom: 12px; }
.prog .pimg span { font-weight: 800; font-size: 20px; line-height: 1.1; }
.prog b { font-size: 18px; line-height: 1.2; }
.prog p { color: var(--mu); font-size: 13px; margin: 6px 0 8px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.prog .price { font-weight: 800; font-size: 20px; margin-top: auto; }
.days { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -20px; padding: 0 20px 4px; }
.days button { flex: none; width: 62px; padding: 8px 0; border-radius: 16px; border: 1px solid var(--ln); background: var(--sf2); display: grid; justify-items: center; cursor: pointer; }
.days button span { font-size: 12px; color: var(--mu); }
.days button b { font-size: 22px; }
.days button.on { background: #fff; color: #000; }
.days button.on span { color: #555; }
.slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 8px; margin-top: 14px; }
.slots button { min-height: 46px; border-radius: 14px; border: 1px solid var(--ln); background: var(--sf2); font-weight: 600; cursor: pointer; }
.slots button.on { background: var(--gold); color: #1a1205; border: 0; }
.slots button:disabled { opacity: .35; text-decoration: line-through; cursor: default; }
.socials { display: flex; justify-content: center; gap: 8px; margin: 20px 0; }
.socials a { width: 48px; height: 48px; border-radius: 14px; display: grid; place-items: center; background: var(--sf2); border: 1px solid var(--ln); }
.socials svg { width: 22px; height: 22px; stroke: #fff; fill: none; stroke-width: 1.7; }
.aud { margin: -6px 0 18px; }
.cnt { display: flex; gap: 14px; flex-wrap: wrap; margin: -4px 0 14px; font-size: 14px; color: var(--mu); }
.cnt b { color: var(--ink); }
.vseg { display: flex; background: var(--sf2); border: 1px solid var(--ln); border-radius: 16px; padding: 4px; }
.vseg button { flex: 1; min-height: 42px; border: 0; background: none; border-radius: 12px; color: var(--mu2); font-weight: 600; cursor: pointer; }
.vseg button.on { background: #fff; color: #000; }
.toast { position: fixed; left: 50%; bottom: calc(100px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); background: #fff; color: #000; padding: 10px 16px; border-radius: 14px; font-weight: 600; z-index: 40; }
`;
