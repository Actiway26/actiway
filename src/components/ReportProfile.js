"use client";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

const REASONS = [
  ["sahte", "Sahte profil / başkasını taklit ediyor"],
  ["foto", "Başkasına ait fotoğraf kullanıyor"],
  ["uygunsuz", "Uygunsuz içerik veya fotoğraf"],
  ["yaniltici", "Yanıltıcı bilgi (unvan, başarı, sonuç)"],
  ["diger", "Diğer"],
];

// Profil altı: "Bu profili bildir"
export default function ReportProfile({ profileId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [state, setState] = useState("idle");
  const [err, setErr] = useState("");

  async function send() {
    if (!reason) return setErr("Bir sebep seç.");
    setState("busy"); setErr("");
    const { error } = await getSupabase().rpc("report_profile", { p_profile: profileId, p_reason: reason, p_details: details });
    if (error) { setState("idle"); return setErr("Gönderilemedi, lütfen tekrar dene."); }
    setState("done");
  }

  if (state === "done") return <p className="sm mu" style={{ textAlign: "center", margin: "14px 0 0" }}>Bildirimin için teşekkürler. İnceleyeceğiz.</p>;
  if (!open) return (
    <p style={{ textAlign: "center", margin: "14px 0 0" }}>
      <button onClick={() => setOpen(true)} className="sm mu" style={{ background: "none", border: 0, textDecoration: "underline", cursor: "pointer", font: "inherit", fontSize: 13, color: "var(--mu)" }}>Bu profili bildir</button>
    </p>
  );
  return (
    <section className="card" style={{ marginTop: 14 }}>
      <h2 style={{ fontSize: 20, marginTop: 0 }}>Bu profili bildir</h2>
      <div role="radiogroup" aria-label="Sebep" style={{ display: "grid", gap: 8, marginBottom: 10 }}>
        {REASONS.map(([k, l]) => (
          <label key={k} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, cursor: "pointer" }}>
            <input type="radio" name="rr" checked={reason === k} onChange={() => { setReason(k); setErr(""); }} style={{ width: 18, height: 18, accentColor: "#fff" }} />{l}
          </label>
        ))}
      </div>
      <textarea rows={3} maxLength={500} placeholder="İstersen kısaca açıkla (isteğe bağlı)" value={details} onChange={(e) => setDetails(e.target.value)}
        style={{ width: "100%", boxSizing: "border-box", background: "var(--sf2)", border: "1px solid var(--ln)", borderRadius: 14, padding: 12, color: "var(--ink)", font: "inherit", fontSize: 14 }} />
      <p aria-live="polite" className="sm" style={{ color: "#ff7b7b", minHeight: 18, margin: "6px 0" }}>{err}</p>
      <div className="two">
        <button className="btn" onClick={() => setOpen(false)}>Vazgeç</button>
        <button className="btn pri" onClick={send} disabled={state === "busy"}>{state === "busy" ? "Gönderiliyor…" : "Gönder"}</button>
      </div>
    </section>
  );
}
