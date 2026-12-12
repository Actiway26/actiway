import { createClient } from "@supabase/supabase-js";

// Bu iki değer herkese açık (publishable) anahtarlardır; tarayıcıda kullanılmaları güvenlidir.
// Gizli "service role" anahtarı ASLA buraya yazılmaz.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dsjqydlwanzmxrwcjlwq.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_QC4-tCBJNdL0R69K1fV3Rg_-cQvqfHF";

let browserClient = null;

// Tarayıcı tarafı: oturum hatırlanır
export function getSupabase() {
  if (typeof window === "undefined") {
    return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  }
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return browserClient;
}

// Sunucu tarafı (herkese açık sayfalar): oturum yok, sadece yayındaki veriler okunur
export function getServerSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
}

export function publicUrl(path) {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}

export function slugify(text) {
  const map = { ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", İ: "i" };
  return (text || "")
    .toLocaleLowerCase("tr")
    .replace(/[ığüşöçİ]/g, (c) => map[c] || c)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export const RESERVED = ["giris", "panel", "sporcular", "sifre", "onizle", "rehber", "admin", "api", "kart", "vitrin", "demo", "onay", "kvkk", "kullanim-sartlari", "sponsor", "reklam"];

export function formatDate(iso) {
  if (!iso) return "";
  const months = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}
