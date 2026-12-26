"use client";
import { useEffect, useState } from "react";

const codeOk = (c) => /^\d{6}$/.test(c);

// Doğrulayıcı uygulama kurulu adminin girişte kod girmesi
export function MfaChallenge({ sb, onDone }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function verify() {
    if (!codeOk(code)) return setErr("6 haneli kodu yaz.");
    setBusy(true); setErr("");
    const { data: f } = await sb.auth.mfa.listFactors();
    const factor = (f?.totp || []).find((x) => x.status === "verified");
    if (!factor) { setBusy(false); return setErr("Doğrulayıcı bulunamadı."); }
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
    setBusy(false);
    if (error) return setErr("Kod hatalı veya süresi geçmiş. Uygulamadaki güncel kodu yaz.");
    onDone();
  }
  return (
    <div className="card">
      <h2 style={{ fontSize: 20, marginTop: 0 }}>Doğrulama kodu</h2>
      <p className="sm mu" style={{ marginTop: 0 }}>Admin paneli için telefonundaki doğrulayıcı uygulamadaki (Google Authenticator gibi) 6 haneli kodu yaz.</p>
      <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code} aria-describedby="mfa-err"
        onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && verify()}
        style={{ width: "100%", boxSizing: "border-box", fontSize: 24, letterSpacing: 8, textAlign: "center" }} />
      <p id="mfa-err" aria-live="polite" className="sm" style={{ color: "#ff7b7b", minHeight: 18, margin: "6px 0" }}>{err}</p>
      <button className="btn pri block" onClick={verify} disabled={busy}>{busy ? "Kontrol ediliyor…" : "Devam et"}</button>
    </div>
  );
}

// Güvenlik sekmesi: doğrulayıcı uygulamayı kur / kaldır
export function MfaSetup({ sb, ok }) {
  const [factor, setFactor] = useState(undefined);
  const [enroll, setEnroll] = useState(null);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data } = await sb.auth.mfa.listFactors();
    setFactor((data?.totp || []).find((x) => x.status === "verified") || null);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  async function start() {
    setBusy(true); setErr("");
    const { data: all } = await sb.auth.mfa.listFactors();
    for (const f of all?.all || []) if (f.status !== "verified") await sb.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "ActiWay admin " + new Date().toISOString().slice(0, 10) });
    setBusy(false);
    if (error) return setErr("Başlatılamadı: " + error.message);
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function confirm() {
    if (!codeOk(code)) return setErr("Uygulamadaki 6 haneli kodu yaz.");
    setBusy(true); setErr("");
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: enroll.id, code });
    setBusy(false);
    if (error) return setErr("Kod tutmadı. Uygulamadaki güncel kodu yaz.");
    setEnroll(null); setCode(""); ok("İki aşamalı giriş açıldı."); load();
  }

  async function remove() {
    if (!window.confirm("İki aşamalı girişi kapatmak admin hesabını daha az güvenli yapar. Kapatılsın mı?")) return;
    setBusy(true);
    const { error } = await sb.auth.mfa.unenroll({ factorId: factor.id });
    setBusy(false);
    if (error) return setErr("Kapatılamadı: " + error.message);
    ok("İki aşamalı giriş kapatıldı."); load();
  }

  if (factor === undefined) return <div className="card mu">Yükleniyor…</div>;
  return (
    <div className="card">
      <h2 style={{ fontSize: 20, marginTop: 0 }}>İki aşamalı giriş</h2>
      {factor && !enroll && (
        <>
          <p className="sm" style={{ marginTop: 0 }}><b style={{ color: "#5fd49a" }}>Açık.</b> <span className="mu">Admin paneline her girişte telefonundaki koddan da istenecek. Şifren ele geçse bile kod olmadan admin işlemi yapılamaz.</span></p>
          <button className="btn block" onClick={remove} disabled={busy}>Kapat</button>
        </>
      )}
      {!factor && !enroll && (
        <>
          <p className="sm" style={{ marginTop: 0 }}><b style={{ color: "#ffb45c" }}>Kapalı.</b> <span className="mu">Açarsan admin paneline girerken şifrene ek olarak telefonundaki 6 haneli kod istenir. Önce telefonuna Google Authenticator veya Microsoft Authenticator uygulamasını kur.</span></p>
          <button className="btn pri block" onClick={start} disabled={busy}>İki aşamalı girişi aç</button>
        </>
      )}
      {enroll && (
        <>
          <p className="sm mu" style={{ marginTop: 0 }}>1. Doğrulayıcı uygulamada “+” ya basıp bu QR kodu okut. Telefondaysan aşağıdaki anahtarı elle de girebilirsin.</p>
          <div style={{ background: "#fff", borderRadius: 14, padding: 10, width: 190, margin: "0 auto 10px" }}>
            <img src={enroll.qr} alt="Doğrulayıcı uygulama için QR kod" width={170} height={170} style={{ display: "block" }} />
          </div>
          <p className="sm" style={{ textAlign: "center", wordBreak: "break-all", margin: "0 0 12px" }}><span className="mu">Anahtar: </span><code>{enroll.secret}</code></p>
          <p className="sm mu">2. Uygulamada görünen 6 haneli kodu yaz:</p>
          <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" value={code} aria-describedby="mfa-set-err"
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setErr(""); }}
            style={{ width: "100%", boxSizing: "border-box", fontSize: 22, letterSpacing: 6, textAlign: "center" }} />
          <div className="two" style={{ marginTop: 10 }}>
            <button className="btn" onClick={() => { sb.auth.mfa.unenroll({ factorId: enroll.id }); setEnroll(null); setCode(""); }}>Vazgeç</button>
            <button className="btn pri" onClick={confirm} disabled={busy}>Onayla</button>
          </div>
        </>
      )}
      <p id="mfa-set-err" aria-live="polite" className="sm" style={{ color: "#ff7b7b", minHeight: 18, margin: "8px 0 0" }}>{err}</p>
    </div>
  );
}
