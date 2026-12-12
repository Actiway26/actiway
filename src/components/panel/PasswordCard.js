"use client";
import { useState } from "react";

// Panelim: şifre belirle / değiştir
export default function PasswordCard({ sb, ok, fail }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (p1.length < 8) return fail("Şifre en az 8 karakter olmalı.");
    if (p1 !== p2) return fail("İki şifre birbirinin aynı değil.");
    setBusy(true);
    const { error } = await sb.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) return fail("Şifre kaydedilemedi: " + error.message);
    setP1(""); setP2("");
    ok("Şifreniz kaydedildi. Artık e-posta ve şifrenizle giriş yapabilirsiniz.");
  }

  return (
    <details className="card">
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Şifre belirle / değiştir</summary>
      <form className="form" style={{ marginTop: 12 }} onSubmit={save}>
        <div className="fl"><label htmlFor="pw1">Yeni şifre (en az 8 karakter)</label>
          <input id="pw1" type="password" autoComplete="new-password" required minLength={8} value={p1} onChange={(e) => setP1(e.target.value)} /></div>
        <div className="fl"><label htmlFor="pw2">Yeni şifre (tekrar)</label>
          <input id="pw2" type="password" autoComplete="new-password" required value={p2} onChange={(e) => setP2(e.target.value)} /></div>
        <button className="btn pri" disabled={busy}>{busy ? "Kaydediliyor…" : "Şifremi kaydet"}</button>
      </form>
    </details>
  );
}
