import { notFound } from "next/navigation";
import { getServerSupabase, publicUrl, formatDate } from "@/lib/supabase";
import { brand, placements, roles } from "@/config/brand";
import Carousel from "@/components/Carousel";

export const dynamic = "force-dynamic";

async function load(slug) {
  const sb = getServerSupabase();
  const { data: p } = await sb.from("profiles").select("*").eq("slug", slug).maybeSingle();
  if (!p) return null;
  const [{ data: comps }, { data: photos }, { data: spons }] = await Promise.all([
    sb.from("competitions").select("*").eq("profile_id", p.id).order("event_date", { ascending: false }),
    sb.from("competition_photos").select("*").eq("profile_id", p.id).order("sort_order"),
    sb.from("sponsors").select("*").eq("profile_id", p.id).order("sort_order"),
  ]);
  return { p, comps: comps || [], photos: photos || [], spons: spons || [] };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return { title: brand.name };
  return { title: `${d.p.full_name} | ${brand.name}`, description: d.p.bio || undefined };
}

function initials(n) {
  return (n || "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function waLink(phone) {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "90" + digits.slice(1);
  return digits ? `https://wa.me/${digits}` : null;
}

export default async function Profile({ params }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { p, comps, photos, spons } = d;
  const photo = publicUrl(p.photo_url);
  const wins = comps.filter((c) => c.placement === "1").length;
  const pods = comps.filter((c) => ["1", "2", "3"].includes(c.placement)).length;
  const wa = waLink(p.phone_public);

  return (
    <main className="wrap">
      <header className="top">
        <a className="logo" href="/">{brand.name}</a>
        <a className="pill" href="/sporcular">Sporcular</a>
      </header>

      <div className="ph">
        {photo ? <div className="img" style={{ backgroundImage: `url(${photo})` }} /> : <div className="mono">{initials(p.full_name)}</div>}
        <div className="meta">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {p.badge && <span className="pill gold">{p.badge}</span>}
            {p.is_verified && <span className="pill" style={{ color: "var(--a1)" }}>✓ Doğrulanmış</span>}
          </div>
          <h1>{p.full_name}</h1>
          <div style={{ color: "#c9cfdb" }}>{[roles[p.role] || "", p.branch, p.city].filter(Boolean).join(" · ")}</div>
        </div>
      </div>

      {comps.length > 0 && (
        <div className="two" style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))", margin: "12px 0" }}>
          {[[comps.length, "Müsabaka"], [wins, "Şampiyonluk"], [pods, "Kürsü"]].map(([v, l]) => (
            <div className="card" key={l} style={{ textAlign: "center", padding: 10 }}>
              <div className="disp" style={{ fontSize: 28, fontWeight: 700 }}>{v}</div>
              <div className="sm mu">{l}</div>
            </div>
          ))}
        </div>
      )}

      {p.bio && <p style={{ color: "#d5dae4", whiteSpace: "pre-line" }}>{p.bio}</p>}

      <div className="acts">
        {wa && <a className="btn pri" href={wa}>WhatsApp'tan yaz</a>}
        {p.instagram && <a className="btn" href={`https://instagram.com/${p.instagram.replace(/^@/, "")}`}>Instagram</a>}
        {p.phone_public && <a className="btn" href={`tel:${p.phone_public.replace(/\s/g, "")}`}>Ara: {p.phone_public}</a>}
        {p.email_public && <a className="btn" href={`mailto:${p.email_public}`}>E-posta</a>}
      </div>

      <div className="sec"><h2>Vitrin</h2></div>
      {comps.length === 0 && <div className="empty">Henüz müsabaka eklenmemiş.</div>}
      {comps.map((c) => {
        const pl = placements[c.placement] || null;
        const imgs = photos.filter((x) => x.competition_id === c.id).map((x) => publicUrl(x.path));
        return (
          <article className="vc" key={c.id}>
            <Carousel photos={imgs} title={c.name} />
            <div style={{ paddingTop: 6 }}>
              {pl && <span className="place" style={{ background: pl.bg, color: pl.fg }}>{pl.label}</span>}
              <h2>{c.name}</h2>
              {c.category && <div className="cat">({c.category})</div>}
              {c.description && <p>{c.description}</p>}
              <div className="vmeta">
                {c.location && <span>📍 {c.location}</span>}
                {c.event_date && <span>📅 {formatDate(c.event_date)}</span>}
              </div>
              {c.sponsor_names?.length > 0 && (
                <div className="chips">{c.sponsor_names.map((s) => <span className="pill" key={s}>{s}</span>)}</div>
              )}
            </div>
          </article>
        );
      })}

      {spons.length > 0 && (
        <>
          <div className="sec"><h2>Sponsorlar</h2></div>
          <div className="chips">{spons.map((s) => <span className="pill" key={s.id}>{s.name}</span>)}</div>
        </>
      )}
    </main>
  );
}
