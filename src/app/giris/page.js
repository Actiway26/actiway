"use client";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { brand } from "@/config/brand";
import SiteNav from "@/components/SiteNav";

// Supabase hata mesajlarını Türkçeye çevirir
function tr(msg = "") {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "E-posta veya şifre hatalı.";
  if (m.includes("email not confirmed")) return "E-postanız henüz doğrulanmadı. Gelen kutunuzdaki doğrulama bağlantısına tıklayın.";
  if (m.includes("already registered")) return "Bu e-postayla zaten bir hesap var. Giriş yapın ya da şifrenizi sıfırlayın.";
  if (m.includes("password should be")) return "Şifre en az 8 karakter olmalı.";
  if (m.includes("rate limit") || m.includes("too many")) return "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.";
  if (m.includes("invalid email") || m.includes("unable to validate email")) return "Geçerli bir e-posta adresi yazın.";
  return msg;
}

export default function Giris() {
  const [mode, setMode] = useState("login"); // login | signup | reset | link
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("kayit") === "1") setMode("signup");
    if (q.get("email")) setEmail(q.get("email"));
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    sb.auth.getSession().then(({ data }) => { if (data.session) window.location.href = "/panel"; });
    const { data: sub } = sb.auth.onAuthStateChange((e, session) => {
      if (session && e !== "PASSWORD_RECOVERY") window.location.href = "/panel";
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const pick = (m) => { setMode(m); setErr(""); setMsg(""); };
  const origin = () => window.location.origin;

  async function submit(e) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    const sb = getSupabase();
    const em = email.trim();
    try {
      if (mode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email: em, password: pass });
        if (error) throw error;
        window.location.href = "/panel";
      } else if (mode === "signup") {
        if (pass.length < 8) throw new Error("Password should be at least 8");
        const { data, error } = await sb.auth.signUp({ email: em, password: pass, options: { emailRedirectTo: `${origin()}/panel` } });
        if (error) throw error;
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          throw new Error("already registered");
        }
        if (data.session) { window.location.href = "/panel"; return; }
        setMsg("Hesabınız oluşturuldu. E-postanıza gelen doğrulama bağlantısına bir kez tıklayın; sonra bu sayfadan e-posta ve şifrenizle giriş yapabilirsiniz.");
        setMode("login");
      } else if (mode === "reset") {
        const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: `${origin()}/sifre` });
        if (error) throw error;
        setMsg("Şifre belirleme bağlantısı e-postanıza gönderildi. Bağlantıya tıklayıp yeni şifrenizi belirleyin.");
      } else if (mode === "link") {
        const { error } = await sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: `${origin()}/panel`, shouldCreateUser: false } });
        if (error) throw error;
        setMsg("Giriş bağlantısı e-postanıza gönderildi. Bağlantıyı bu tarayıcıda açın.");
      }
    } catch (er) {
      setErr(tr(er.message));
    }
    setBusy(false);
  }

  const titles = { login: "Giriş yap", signup: "Hesap oluştur", reset: "Şifremi unuttum", link: "Bağlantıyla giriş" };
  const buttons = { login: "Giriş yap", signup: "Hesabımı oluştur", reset: "Şifre belirleme bağlantısı gönder", link: "Giriş bağlantısı gönder" };
  const needsPass = mode === "login" || mode === "signup";

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a></header>
      <h1 style={{ fontSize: 38, margin: "6px 4px 14px" }}>{titles[mode]}</h1>

      {(mode === "login" || mode === "signup") && (
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => pick("login")}>Giriş yap</button>
          <button role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => pick("signup")}>Hesap oluştur</button>
        </div>
      )}

      <form className="form card" onSubmit={submit}>
        <div className="fl">
          <label htmlFor="email">E-posta</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {needsPass && (
          <div className="fl">
            <label htmlFor="pass">Şifre{mode === "signup" ? " (en az 8 karakter)" : ""}</label>
            <div style={{ position: "relative" }}>
              <input id="pass" type={show ? "text" : "password"} required minLength={mode === "signup" ? 8 : 1}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={pass} onChange={(e) => setPass(e.target.value)} style={{ paddingRight: 84 }} />
              <button type="button" onClick={() => setShow(!show)} className="pill"
                style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", cursor: "pointer" }}>
                {show ? "Gizle" : "Göster"}
              </button>
            </div>
          </div>
        )}
        <button className="btn pri" disabled={busy || !email || (needsPass && !pass)}>{busy ? "Bekleyin…" : buttons[mode]}</button>
        {mode === "signup" && (
          <p className="note" style={{ margin: 0 }}>
            Hesap oluşturarak <a href="/kullanim-sartlari" target="_blank" style={{ color: "inherit" }}>Kullanım Şartları</a>’nı kabul etmiş olursunuz. Kişisel verileriniz <a href="/kvkk" target="_blank" style={{ color: "inherit" }}>KVKK Aydınlatma Metni</a>’ne uygun olarak işlenir.
          </p>
        )}
      </form>

      {msg && <p className="okmsg" style={{ margin: "12px 4px" }}>{msg}</p>}
      {err && <p className="err" style={{ margin: "12px 4px" }}>{err}</p>}

      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {mode !== "reset" && <button className="btn" onClick={() => pick("reset")}>Şifremi unuttum / şifrem yok</button>}
        {mode !== "link" && <button className="btn" onClick={() => pick("link")}>Şifresiz, e-posta bağlantısıyla gir</button>}
        {(mode === "reset" || mode === "link") && <button className="btn" onClick={() => pick("login")}>← Şifreyle girişe dön</button>}
      </div>

      <style>{`
        .seg { display: flex; background: var(--sf2); border: 1px solid var(--ln); border-radius: 16px; padding: 4px; margin-bottom: 12px; }
        .seg button { flex: 1; min-height: 42px; border: 0; background: none; border-radius: 12px; color: var(--mu2); font-weight: 600; cursor: pointer; }
        .seg button.on { background: #fff; color: #000; }
      `}</style>
      <SiteNav active="panel" />
    </main>
  );
}
