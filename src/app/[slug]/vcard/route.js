import { getServerSupabase } from "@/lib/supabase";
import { brand } from "@/config/brand";

export const dynamic = "force-dynamic";

// "Rehbere Kaydet": telefonun rehberine eklenecek kişi kartı (.vcf)
function esc(v) {
  return String(v || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

export async function GET(request, { params }) {
  const { slug } = await params;
  const sb = getServerSupabase();
  const { data: p } = await sb
    .from("profiles")
    .select("slug, full_name, branch, city, bio, phone_public, email_public, instagram, website")
    .eq("slug", slug)
    .maybeSingle();
  if (!p) return new Response("Bulunamadı", { status: 404 });

  const origin = new URL(request.url).origin;
  const parts = (p.full_name || "").trim().split(/\s+/);
  const last = parts.length > 1 ? parts.pop() : "";
  const first = parts.join(" ");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(last)};${esc(first)};;;`,
    `FN:${esc(p.full_name)}`,
    p.branch ? `TITLE:${esc(p.branch)}` : null,
    `ORG:${esc(brand.name)}`,
    p.phone_public ? `TEL;TYPE=CELL:${esc(p.phone_public)}` : null,
    p.email_public ? `EMAIL;TYPE=INTERNET:${esc(p.email_public)}` : null,
    `URL:${origin}/${p.slug}`,
    p.instagram ? `X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/${esc(p.instagram.replace(/^@/, ""))}` : null,
    p.city ? `ADR;TYPE=HOME:;;;${esc(p.city)};;;` : null,
    p.bio ? `NOTE:${esc(p.bio.slice(0, 300))}` : null,
    "END:VCARD",
  ].filter(Boolean);

  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${p.slug}.vcf"`,
    },
  });
}
