import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Reklam tıklamasını sayar ve markanın sitesine yönlendirir (adres veritabanından gelir)
export async function GET(req, { params }) {
  const { id } = await params;
  const home = new URL("/", req.url);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.redirect(home);
  const { data } = await getServerSupabase().rpc("ad_click", { p_id: id });
  const url = typeof data === "string" ? data : null;
  if (!url || !/^https:\/\//.test(url)) return NextResponse.redirect(home);
  return NextResponse.redirect(url, 302);
}
