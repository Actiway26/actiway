import { ImageResponse } from "next/og";
import { getServerSupabase, publicUrl } from "@/lib/supabase";
import { brand, roles } from "@/config/brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "ActiWay profili";

// Türkçe karakterler için yazı tipini yalnızca kullanılan harflerle Google Fonts'tan al
async function font(text, weight) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Inter:wght@${weight}&text=${encodeURIComponent(text)}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch { return null; }
}

export default async function Image({ params }) {
  const { slug } = await params;
  const sb = getServerSupabase();
  const { data: p } = await sb.from("profiles").select("full_name, role, branch, city, photo_url, is_verified, badge").eq("slug", slug).maybeSingle();

  const name = p?.full_name || brand.name;
  const line = p ? [roles[p.role], p.branch, p.city].filter(Boolean).join(" · ") : brand.slogan || "";
  const photo = p?.photo_url ? publicUrl(p.photo_url) : null;
  const badge = p?.badge || "";
  const text = name + line + badge + brand.name + "Profilimi incele ✓·" + "actiway";
  const [bold, reg] = await Promise.all([font(text, 800), font(text, 500)]);
  const fonts = [bold && { name: "Inter", data: bold, weight: 800 }, reg && { name: "Inter", data: reg, weight: 500 }].filter(Boolean);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#000", color: "#fff", fontFamily: "Inter", position: "relative" }}>
        {photo ? (
          <img src={photo} width={520} height={630} style={{ width: 520, height: 630, objectFit: "cover" }} />
        ) : (
          <div style={{ width: 520, height: 630, display: "flex", alignItems: "center", justifyContent: "center", background: "#151515", fontSize: 200, fontWeight: 800, color: "#333" }}>
            {name.slice(0, 1)}
          </div>
        )}
        <div style={{ position: "absolute", left: 360, top: 0, width: 160, height: 630, display: "flex", background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, #000 100%)" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 60px 0 40px" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800, background: "linear-gradient(90deg, #35d0c6, #8b7cf6)", backgroundClip: "text", color: "transparent", marginBottom: 28 }}>{brand.name}</div>
          <div style={{ display: "flex", alignItems: "center", fontSize: name.length > 18 ? 58 : 72, fontWeight: 800, lineHeight: 1.05 }}>
            <span>{name}</span>
            {p?.is_verified && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 46, height: 46, borderRadius: 99, background: "#3b82f6", fontSize: 28, marginLeft: 16 }}>✓</div>
            )}
          </div>
          {line && <div style={{ display: "flex", fontSize: 32, fontWeight: 500, color: "#a3a3a3", marginTop: 18 }}>{line}</div>}
          {badge && (
            <div style={{ display: "flex", marginTop: 22 }}>
              <div style={{ display: "flex", fontSize: 26, fontWeight: 800, color: "#1a1206", background: "#f3c76b", borderRadius: 99, padding: "8px 22px" }}>{badge}</div>
            </div>
          )}
          <div style={{ display: "flex", marginTop: 44 }}>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 800, color: "#000", background: "#fff", borderRadius: 99, padding: "14px 32px" }}>Profilimi incele</div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
