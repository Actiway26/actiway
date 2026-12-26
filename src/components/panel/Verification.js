"use client";
import { useEffect, useState } from "react";

const MAX = 8 * 1024 * 1024;

// Panel: doğrulama (mavi tik) başvurusu
export default function Verification({ sb, uid, ok, fail }) {
  const [verified, setVerified] = useState(false);
  const [last, setLast] = useState(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [badge, setBadge] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const [{ data: p }, { data: r }] = await Promise.all([
      sb.from("profiles").select("is_verified").eq("id", uid).maybeSingle(),
      sb.from("verification_requests").select("id, status, admin_note, created_at, reviewed_at").eq("profile_id", uid).order("created_at", { ascending: false }).limit(1),
    ]);
    setVerified(!!p?.is_verified); setLast(r?.[0] || null);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [uid]);

  async function send() {
    if (!file) return fail("Belge fotoğrafını veya PDF'ini seç.");
    if (file.size > MAX) return fail("Dosya en fazla 8 MB olabilir.");
    if (!/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/.test(file.type)) return fail("Sadece fotoğraf (JPG, PNG) veya PDF yükleyebilirsin.");
    if (note.trim().length < 5) return fail("Neyin doğrulanmasını istediğini kısaca yaz.");
    setBusy(true);
    const ext = file.type === "application/pdf" ? "pdf" : (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
    const path = `${uid}/${Date.now()}.${ext}`;
    const { error: ue } = await sb.storage.from("verification-docs").upload(path, file, { contentType: file.type });
    if (ue) { setBusy(false); return fail("Belge yüklenemedi: " + ue.message); }
    const { error } = await sb.from("verification_requests").insert({ profile_id: uid, document_path: path, note: note.trim().slice(0, 500), requested_badge: badge.trim().slice(0, 30) || null });
    setBusy(false);
    if (error) { await sb.storage.from("verification-docs").remove([path]); return fail("Başvuru gönderilemedi: " + error.message); }
    setOpen(false); setNote(""); setBadge(""); setFile(null);
    ok("Başvurun alındı. İncelendikten sonra sonucu burada göreceksin.");
    load();
  }

  if (verified) return (
    <div className="card" style={{ marginBottom: 14, display: "flex", gap: 10, alignItems: "center" }}>
      <span style={{ display: "inline-grid", placeItems: "center", width: 26, height: 26, borderRadius: 99, background: "#3b82f6", color: "#fff", fontSize: 14, flex: "none" }}>✓</span>
      <div><b>Doğrulanmış profil</b><div className="sm mu">Profilinde mavi tik görünüyor.</div></div>
    </div>
  );

  const pending = last?.status === "pending";
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <b style={{ fontSize: 18 }}>Mavi tik (doğrulama)</b>
      {pending && <p className="sm mu" style={{ margin: "6px 0 0" }}>Başvurun inceleniyor ({new Date(last.created_at).toLocaleDateString("tr-TR")}). Sonuçlanınca burada görünecek.</p>}
      {!pending && last?.status === "rejected" && (
        <p className="sm" style={{ margin: "6px 0 0", color: "#ffb45c" }}>Son başvurun onaylanmadı.{last.admin_note ? ` Not: ${last.admin_note}` : ""} Yeni belgeyle tekrar başvurabilirsin.</p>
      )}
      {!pending && !open && (
        <>
          <p className="sm mu" style={{ margin: "6px 0 10px" }}>Kimliğini veya unvanını (antrenörlük belgesi, federasyon kartı, IFBB Pro kartı gibi) belgeleyerek profiline mavi tik alabilirsin.</p>
          <button className="btn block" onClick={() => setOpen(true)}>Doğrulama başvurusu yap</button>
        </>
      )}
      {!pending && open && (
        <div style={{ marginTop: 10 }}>
          <div className="fl"><label htmlFor="vn">Neyin doğrulanmasını istiyorsun?</label>
            <textarea id="vn" rows={3} maxLength={500} placeholder="Örn. 2024'ten beri lisanslı antrenörüm, belgem ekte." value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <div className="fl"><label htmlFor="vb">İstediğin unvan etiketi <span className="mu" style={{ fontWeight: 400 }}>(isteğe bağlı)</span></label>
            <input id="vb" maxLength={30} placeholder="Örn. IFBB Pro, Milli Sporcu" value={badge} onChange={(e) => setBadge(e.target.value)} /></div>
          <div className="fl"><label htmlFor="vf">Belge (fotoğraf veya PDF, en fazla 8 MB)</label>
            <input id="vf" type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
          <p className="sm mu" style={{ margin: "0 0 10px" }}>Belgeni sadece ActiWay yöneticisi görür, profilinde yayınlanmaz. İnceleme bitince belge sistemden silinir. Kimlik numarası gibi gereksiz bilgileri kapatarak yükleyebilirsin.</p>
          <div className="two">
            <button className="btn" onClick={() => setOpen(false)} disabled={busy}>Vazgeç</button>
            <button className="btn pri" onClick={send} disabled={busy}>{busy ? "Gönderiliyor…" : "Başvuruyu gönder"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
