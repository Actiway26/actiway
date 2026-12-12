import { getServerSupabase, publicUrl } from "@/lib/supabase";
import { brand, roles } from "@/config/brand";
import SiteNav from "@/components/SiteNav";
import AdSlot from "@/components/AdSlot";

export const dynamic = "force-dynamic";
export const metadata = { title: `Sporcular | ${brand.name}` };

export default async function Sporcular() {
  const sb = getServerSupabase();
  const { data } = await sb
    .from("profiles")
    .select("slug, full_name, role, branch, city, photo_url, is_verified")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(100);
  const list = data || [];

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a></header>
      <h1 style={{ fontSize: 40, margin: "6px 0 12px" }}>Sporcular</h1>
      <AdSlot placement="sporcular" />
      <div style={{ display: "grid", gap: 10 }}>
        {list.length === 0 && <div className="empty">Henüz profil yok. İlk profili sen oluştur!</div>}
        {list.map((a) => {
          const ph = publicUrl(a.photo_url);
          return (
            <a className="row" href={`/${a.slug}`} key={a.slug}>
              <span className="av" style={ph ? { backgroundImage: `url(${ph})` } : undefined}>
                {ph ? "" : a.full_name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <span style={{ flex: 1 }}>
                <b style={{ display: "block", fontSize: 17 }}>{a.full_name}{a.is_verified ? " ✓" : ""}</b>
                <span className="sm mu">{[roles[a.role], a.branch, a.city].filter(Boolean).join(" · ")}</span>
              </span>
            </a>
          );
        })}
      </div>
    <SiteNav active="list" />
    </main>
  );
}
