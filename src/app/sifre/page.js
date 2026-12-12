"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand } from "@/config/brand";

// E-postadaki "şifre belirle" bağlantısı buraya gelir
export default function Sifre() {
  const [ready, setReady] = useState(false);
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const sb = getSupabase();
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => { if (session) setReady(true); });
    sb.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    const t = setTimeout(() => setReady((r) => r || "expired"), 4000);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  async function save(e) {
    e.preventDefault();
    setErr("");
    if (pass.length < 8) return setErr("Şifre en az 8 karakter olmalı.");
    if (pass !== pass2) return setErr("İki şifre birbirinin aynı değil.");
    setBusy(true);
    const { error } = await getSupabase().auth.updateUser({ password: pass });
    setBusy(false);
    if (error) return setErr("Şifre kaydedilemedi: " + error.message);
    setDone(true);
  }

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a></header>
      <h1 style={{ fontSize: 38, margin: "6px 4px 14px" }}>Yeni şifre</h1>
      {done ? (
        <div className="card">
          <p style={{ marginTop: 0 }}>Şifreniz kaydedildi. Artık her cihazdan e-posta ve şifrenizle giriş yapabilirsiniz.</p>
          <a className="btn pri block" href="/panel">Panelime git</a>
        </div>
      ) : ready === "expired" ? (
        <div className="card">
          <p style={{ marginTop: 0 }}>Bağlantının süresi dolmuş ya da bağlantı farklı bir tarayıcıda açılmış. Yeni bir bağlantı isteyin.</p>
          <a className="btn block" href="/giris">Giriş sayfasına dön</a>
        </div>
      ) : !ready ? (
        <p className="mu" style={{ margin: "0 4px" }}>Bağlantı kontrol ediliyor…</p>
      ) : (
        <form className="form card" onSubmit={save}>
          <div className="fl"><label htmlFor="p1">Yeni şifre (en az 8 karakter)</label>
            <input id="p1" type="password" autoComplete="new-password" required minLength={8} value={pass} onChange={(e) => setPass(e.target.value)} /></div>
          <div className="fl"><label htmlFor="p2">Yeni şifre (tekrar)</label>
            <input id="p2" type="password" autoComplete="new-password" required value={pass2} onChange={(e) => setPass2(e.target.value)} /></div>
          <button className="btn pri" disabled={busy}>{busy ? "Kaydediliyor…" : "Şifremi kaydet"}</button>
          {err && <p className="err" style={{ margin: 0 }}>{err}</p>}
        </form>
      )}
    </main>
  );
}
