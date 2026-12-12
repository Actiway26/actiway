"use client";
import { useEffect, useState } from "react";
import { goals, placements, vitrinModes } from "@/config/brand";

const EMPTY = { display_name: "", age: "", start_label: "", goal: "weight_loss", duration_weeks: "", m1: "", m2: "", m3: "", quote: "", competition: "", placement: "1" };
const ATTEST = "Bu kişinin bilgilerini paylaşmak için kendisiyle konuştum. Yayından önce kendisinin onay vereceğini biliyorum.";

function shrink(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => { URL.revokeObjectURL(u); resolve(b); }, "image/jpeg", 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
    img.src = u;
  });
}

// Panel: vitrin modu + öğrenci kartları (öğrenci onayı olmadan yayına çıkmaz)
export default function Students({ sb, uid, mode, onMode, ok, fail }) {
  const [list, setList] = useState([]);
  const [f, setF] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [attest, setAttest] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  async function load() {
    const { data } = await sb.from("students").select("*").eq("profile_id", uid).order("created_at", { ascending: false });
    setList(data || []);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [uid]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function changeMode(e) {
    const v = e.target.value;
    const { error } = await sb.from("profiles").update({ vitrin_mode: v }).eq("id", uid);
    if (error) return fail("Kaydedilemedi: " + error.message);
    onMode(v);
    ok("Vitrin ayarı kaydedildi.");
  }

  async function shareLink(s) {
    const { data: token, error } = await sb.rpc("student_new_link", { p_student: s.id });
    if (error || !token) return fail("Bağlantı oluşturulamadı.");
    const url = `${window.location.origin}/onay/${token}`;
    const text = `Merhaba ${s.display_name}, seni ActiWay profilimde öğrencim olarak göstermek istiyorum. Kartını buradan görüp onaylayabilir, fotoğraflarda yüzünü gizleyebilir ya da reddedebilirsin: ${url}`;
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch { /* kullanıcı vazgeçti */ return; }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    try { await navigator.clipboard.writeText(url); ok("Bağlantı kopyalandı ve WhatsApp açıldı."); } catch {}
  }

  async function add(e) {
    e.preventDefault();
    if (!attest) return fail("Devam etmek için onay kutusunu işaretleyin.");
    if (files.length > 6) return fail("En fazla 6 fotoğraf ekleyebilirsiniz.");
    setBusy(true);
    const metrics = [f.m1, f.m2, f.m3].map((x) => x.trim()).filter(Boolean);
    const { data: row, error } = await sb.from("students").insert({
      profile_id: uid,
      display_name: f.display_name.trim(),
      age: f.age ? Number(f.age) : null,
      start_label: f.start_label.trim() || null,
      goal: f.goal,
      duration_weeks: f.duration_weeks ? Number(f.duration_weeks) : null,
      metrics,
      quote: f.quote.trim() || null,
      competition: f.goal === "stage" ? f.competition.trim() || null : null,
      placement: f.goal === "stage" && f.competition.trim() ? f.placement : null,
      coach_attested: true,
    }).select().single();
    if (error) { setBusy(false); return fail("Eklenemedi: " + error.message); }
    let n = 0;
    for (const file of files) {
      const blob = await shrink(file);
      if (!blob) continue;
      const { error: ue } = await sb.storage.from("student-pending").upload(`${uid}/${row.id}/${String(n).padStart(2, "0")}.jpg`, blob, { contentType: "image/jpeg" });
      if (ue) { fail("Fotoğraf yüklenemedi: " + ue.message); break; }
      n++;
    }
    if (n) await sb.from("students").update({ photo_count: n }).eq("id", row.id);
    setBusy(false);
    setF(EMPTY); setFiles([]); setAttest(false); setOpen(false);
    await load();
    ok("Öğrenci eklendi. Şimdi onay bağlantısını öğrencinize gönderin.");
  }

  async function del(s) {
    if (!window.confirm(`${s.display_name} kartı ve fotoğrafları kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return;
    const { data: pend } = await sb.storage.from("student-pending").list(`${uid}/${s.id}`);
    if (pend?.length) await sb.storage.from("student-pending").remove(pend.map((x) => `${uid}/${s.id}/${x.name}`));
    const { data: ph } = await sb.from("student_photos").select("path").eq("student_id", s.id);
    if (ph?.length) await sb.storage.from("avatars").remove(ph.map((x) => x.path));
    const { error } = await sb.from("students").delete().eq("id", s.id);
    if (error) return fail("Silinemedi: " + error.message);
    await load();
    ok("Kart silindi.");
  }

  return (
    <>
      <div className="card">
        <div className="fl">
          <label htmlFor="vm">Vitrinimde ne gösterilsin?</label>
          <select id="vm" value={mode} onChange={changeMode}>
            {Object.entries(vitrinModes).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {mode !== "competitions" && (
        <>
          <div className="sec"><h2>Öğrencilerim</h2><span className="sm mu">{list.filter((s) => s.status === "approved").length} yayında</span></div>
          <p className="note" style={{ marginTop: 0 }}>Öğrenci kartları, öğrenciniz gönderdiğiniz bağlantıdan onay verene kadar yayınlanmaz. Öğrenci fotoğraflarda yüzünü gizleyebilir ya da kartı reddedebilir.</p>
          {list.map((s) => (
            <div className="card" key={s.id} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <div>
                  <b style={{ fontSize: 17 }}>{s.display_name}</b>
                  <div className="sm mu">{[goals[s.goal], s.duration_weeks ? `${s.duration_weeks} hafta` : null, s.status === "approved" ? `${s.photo_count} fotoğraf` : `${s.photo_count} fotoğraf yüklendi`].filter(Boolean).join(" · ")}</div>
                  <span className="pill" style={{ marginTop: 6, ...(s.status === "approved" ? { background: "#12341f", color: "#7ee2a1" } : { background: "#3a2a0c", color: "#f3c76b" }) }}>
                    {s.status === "approved" ? "Yayında" : "Öğrenci onayı bekleniyor"}
                  </span>
                </div>
                <button className="btn" style={{ minHeight: 40, flex: "none" }} onClick={() => del(s)} aria-label="Sil">✕</button>
              </div>
              {s.status === "pending" && <button className="btn pri block" style={{ marginTop: 10 }} onClick={() => shareLink(s)}>Onay bağlantısını gönder</button>}
              {s.status === "approved" && <button className="btn block" style={{ marginTop: 10, minHeight: 42 }} onClick={() => shareLink(s)}>Öğrenciye yeni bağlantı gönder</button>}
            </div>
          ))}

          <details className="card" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary style={{ cursor: "pointer", fontWeight: 700 }}>+ Öğrenci ekle</summary>
            <form className="form" style={{ marginTop: 12 }} onSubmit={add}>
              <div className="two">
                <div className="fl"><label htmlFor="sn">Görünecek ad</label><input id="sn" required minLength={2} maxLength={60} placeholder="A.K. ya da Ayşe K." value={f.display_name} onChange={set("display_name")} /></div>
                <div className="fl"><label htmlFor="sa">Yaş (isteğe bağlı)</label><input id="sa" type="number" min={18} max={99} inputMode="numeric" value={f.age} onChange={set("age")} /></div>
              </div>
              <div className="fl"><label htmlFor="ss">Başlangıç noktası</label><input id="ss" maxLength={60} placeholder="Masa başı çalışıyor, hiç spor yapmamıştı" value={f.start_label} onChange={set("start_label")} /></div>
              <div className="two">
                <div className="fl"><label htmlFor="sg">Hedef</label>
                  <select id="sg" value={f.goal} onChange={set("goal")}>{Object.entries(goals).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div className="fl"><label htmlFor="sd">Süre (hafta)</label><input id="sd" type="number" min={1} max={260} inputMode="numeric" value={f.duration_weeks} onChange={set("duration_weeks")} /></div>
              </div>
              {f.goal === "stage" && (
                <div className="two">
                  <div className="fl"><label htmlFor="sc">Müsabaka (varsa)</label><input id="sc" maxLength={80} value={f.competition} onChange={set("competition")} /></div>
                  <div className="fl"><label htmlFor="sp">Derece</label>
                    <select id="sp" value={f.placement} onChange={set("placement")}>{Object.entries(placements).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
                </div>
              )}
              <div className="fl">
                <label>Gelişim (en fazla 3 madde)</label>
                <input maxLength={60} placeholder="12 haftada −9 kg" value={f.m1} onChange={set("m1")} aria-label="Gelişim 1" />
                <input maxLength={60} placeholder="Squat 40 kg → 90 kg" value={f.m2} onChange={set("m2")} aria-label="Gelişim 2" style={{ marginTop: 8 }} />
                <input maxLength={60} placeholder="Haftada 4 gün düzenli antrenman" value={f.m3} onChange={set("m3")} aria-label="Gelişim 3" style={{ marginTop: 8 }} />
              </div>
              <div className="fl"><label htmlFor="sq">Öğrencinin yorumu</label><textarea id="sq" maxLength={400} value={f.quote} onChange={set("quote")} /></div>
              <p className="note" style={{ margin: 0 }}>Hastalık, ilaç veya tedavi iddiası (ör. “tansiyonum düştü”) ve garanti ifadesi yazmayın; ölçülebilir antrenman sonuçlarına odaklanın.</p>
              <div className="fl">
                <label htmlFor="sf">Fotoğraflar (isteğe bağlı, en fazla 6)</label>
                <input id="sf" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 6))} />
                <span className="sm mu">Fotoğraflar gizli tutulur; öğrenci onay verip hangilerinin, yüzü gizlenerek mi yayınlanacağını seçene kadar kimse göremez. Çıplaklık içeren fotoğraf yüklemeyin.</span>
              </div>
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, color: "var(--mu2)", cursor: "pointer" }}>
                <input type="checkbox" checked={attest} onChange={(e) => setAttest(e.target.checked)} style={{ width: 20, height: 20, marginTop: 2, flex: "none" }} />
                <span>{ATTEST}</span>
              </label>
              <button className="btn pri" disabled={busy}>{busy ? "Ekleniyor…" : "Öğrenciyi ekle"}</button>
            </form>
          </details>
        </>
      )}
    </>
  );
}
