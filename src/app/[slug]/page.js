import { notFound } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase";
import { brand } from "@/config/brand";
import ProfileView from "@/components/profile/ProfileView";

export const dynamic = "force-dynamic";

async function load(slug) {
  const sb = getServerSupabase();
  const { data: p } = await sb.from("profiles").select("*").eq("slug", slug).maybeSingle();
  if (!p) return null;
  const q = (t) => sb.from(t).select("*").eq("profile_id", p.id);
  const [comps, photos, spons, certs, pkgs, avail, studs, sphotos, sban] = await Promise.all([
    q("competitions").order("event_date", { ascending: false }),
    q("competition_photos").order("sort_order"),
    q("sponsors").order("sort_order"),
    q("certificates").order("sort_order"),
    q("packages").eq("is_active", true).order("price_kurus"),
    q("availability").order("weekday").order("start_time"),
    q("students").eq("status", "approved").order("sort_order").order("approved_at", { ascending: false }),
    q("student_photos").order("sort_order"),
    q("sponsor_banners").maybeSingle(),
  ]);
  const { data: cnt } = await sb.rpc("profile_counts", { p_profile: p.id });
  return {
    profile: p,
    competitions: comps.data || [],
    photos: photos.data || [],
    sponsors: spons.data || [],
    certificates: certs.data || [],
    packages: pkgs.data || [],
    availability: avail.data || [],
    students: studs.data || [],
    studentPhotos: sphotos.data || [],
    sponsorBanner: sban.data || null,
    counts: Array.isArray(cnt) ? cnt[0] || null : cnt || null,
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return { title: brand.name };
  return {
    title: `${d.profile.full_name} | ${brand.name}`,
    description: d.profile.bio?.slice(0, 160) || `${d.profile.full_name} – ${brand.name} profili`,
    openGraph: { type: "profile", title: `${d.profile.full_name} | ${brand.name}`, description: d.profile.bio?.slice(0, 160) || `${d.profile.full_name} – ${brand.name} profili`, siteName: brand.name, locale: "tr_TR" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Profile({ params }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  return <ProfileView {...d} />;
}
