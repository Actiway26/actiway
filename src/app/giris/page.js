"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand } from "@/config/brand";
import SiteNav from "@/components/SiteNav";

export default function Giris() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const sb = getSupabase();
    sb.auth.getSession().then(({ data }) => {
      if (data.session) window.location.href = "/panel";
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      if (session) window.location.href = "/panel";
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function sendLink(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const { error } = await getSupabase().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/panel`, shouldCreateUser: true },
    });
    setBusy(false);
    if (error) return setErr("Gönderilemedi: " + error.message);
    setSent(true);
    setMsg("E-postanıza bir giriş bağlantısı gönderdik. Bağlantıya tıklayın ya da e-postadaki kodu aşağıya yazın.");
  }

  async function verify(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const { error } = await getSupabase().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) return setErr("Kod doğrulanamadı: " + error.message);
    window.location.href = "/panel";
  }

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a></header>
      <h1 style={{ fontSize: 40, margin: "6px 0 12px" }}>Giriş yap</h1>
      <p className="mu">Şifre yok: e-postanıza gelen bağlantı veya kodla girersiniz. Hesabınız yoksa otomatik açılır.</p>

      <form className="form card" onSubmit={sendLink}>
        <div className="fl">
          <label htmlFor="email">E-posta adresiniz</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="btn pri" disabled={busy || !email}>{sent ? "Tekrar gönder" : "Giriş bağlantısı gönder"}</button>
      </form>

      {sent && (
        <form className="form card" style={{ marginTop: 12 }} onSubmit={verify}>
          <div className="fl">
            <label htmlFor="code">E-postadaki kod (varsa)</label>
            <input id="code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <button className="btn" disabled={busy || code.length < 6}>Kodla giriş yap</button>
        </form>
      )}

      {msg && <p className="okmsg">{msg}</p>}
      {err && <p className="err">{err}</p>}
      <p className="note">Telefonla (SMS kodu) giriş bir sonraki aşamada eklenecek.</p>
    <SiteNav active="panel" />
    </main>
  );
}
