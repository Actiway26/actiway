"use client";
import { use, useEffect, useState } from "react";
import { getSupabase, publicUrl } from "@/lib/supabase";
import { brand } from "@/config/brand";
import StudentCard from "@/components/students/StudentCard";
import BlurEditor from "@/components/students/BlurEditor";

const CONSENT =
  "Bu kartta yer alan adımın, bilgilerimin ve seçtiğim fotoğrafların antrenörümün ActiWay profilinde herkese açık olarak yayınlanmasına açık rıza veriyorum. Bu rızayı bu bağlantıdan dilediğim zaman geri çekebileceğimi biliyorum.";
const MODES = [["show", "Olduğu gibi"], ["blur", "Bölge gizle"], ["drop", "Kullanma"]];

async function call(body) {
  const { data, error } = await getSupabase().functions.invoke("student-consent", { body });
  if (error) {
    let code = "network";
    try { code = (await error.context.json()).error || code; } catch {}
    return { error: code };
  }
  return data;
}

export default function Onay({ params }) {
  const { token } = use(params);
  const [state, setState] = useState("loading"); // loading | invalid | pending | approved | done-approve | done-delete
  const [d, setD] = useState(null);
  const [name, setName] = useState("");
  const [choice, setChoice] = useState({}); // id -> {mode, data}
  const [editing, setEditing] = useState(null);
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    call({ action: "get", token }).then((r) => {
      if (!r || r.error) return setState("invalid");
      setD(r);
      setName(r.card.display_name);
      setChoice(Object.fromEntries(r.photos.map((p) => [p.id, { mode: "drop" }])));
      setState(r.card.status === "approved" ? "approved" : "pending");
    });
  }, [token]);

  const shown = d ? d.photos.filter((p) => ["show", "blur"].includes(choice[p.id]?.mode) && (choice[p.id].mode === "show" || choice[p.id].data))
    .map((p) => (choice[p.id].mode === "blur" ? choice[p.id].data : p.url)) : [];

  async function approve() {
    setErr("");
    if (!adult || !consent) return setErr("Devam etmek için iki onay kutusunu da işaretleyin.");
    const missing = d.photos.find((p) => choice[p.id]?.mode === "blur" && !choice[p.id].data);
    if (missing) return setErr("Gizlemek istediğin fotoğrafta bölgeyi seçip “Gizle ve kaydet”e bas.");
    setBusy(true);
    const r = await call({
      action: "approve", token, display_name: name.trim(), adult: true, consent: true, consent_text: CONSENT,
      photos: d.photos.map((p) => ({ id: p.id, mode: choice[p.id]?.mode || "drop", data: choice[p.id]?.mode === "blur" ? choice[p.id].data : undefined })),
    });
    setBusy(false);
    if (r?.error) return setErr(r.error === "already_approved" ? "Bu kart zaten onaylanmış." : "Kaydedilemedi, lütfen tekrar deneyin.");
    setState("done-approve");
  }

  async function remove(kind) {
    const q = kind === "withdraw"
      ? "Onayını geri çekersen kart ve fotoğraflar profilden kalıcı olarak silinir. Emin misin?"
      : "Reddedersen kart ve antrenörünün yüklediği fotoğraflar kalıcı olarak silinir. Emin misin?";
    if (!window.confirm(q)) return;
    setBusy(true);
    const r = await call({ action: kind, token });
    setBusy(false);
    if (r?.error) return setErr("İşlem yapılamadı, lütfen tekrar deneyin.");
    setState("done-delete");
  }

  const coach = d?.coach;
  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a></header>

      {state === "loading" && <p className="mu">Yükleniyor…</p>}
      {state === "invalid" && <div className="card"><h2>Bağlantı geçersiz</h2><p className="mu">Bu bağlantı geçersiz, süresi dolmuş ya da kart silinmiş olabilir. Antrenöründen yeni bir bağlantı isteyebilirsin.</p></div>}
      {state === "done-approve" && <div className="card"><h2>Teşekkürler!</h2><p className="mu">Kartın {coach?.full_name} profilinde yayında. Fikrini değiştirirsen bu bağlantıyı tekrar açıp onayını geri çekebilirsin; bağlantıyı saklamanı öneririz.</p>{coach?.slug && <a className="btn pri block" href={`/${coach.slug}`}>Profili gör</a>}</div>}
      {state === "done-delete" && <div className="card"><h2>Silindi</h2><p className="mu">Kart ve fotoğraflar kalıcı olarak silindi.</p></div>}

      {(state === "pending" || state === "approved") && d && (
        <>
          <section className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span className="av" style={coach?.photo_url ? { backgroundImage: `url(${publicUrl(coach.photo_url)})` } : undefined} />
            <div>
              <b>{coach?.full_name}</b>
              <div className="sm mu">{state === "pending" ? "seni öğrenci vitrinine eklemek istiyor" : "profilinde seni öğrencisi olarak gösteriyor"}</div>
            </div>
          </section>

          {state === "approved" && (
            <>
              <StudentCard s={d.card} photos={d.photos.map((p) => p.url)} />
              <button className="btn block" disabled={busy} onClick={() => remove("withdraw")}>Onayımı geri çek ve kartı sil</button>
              {err && <p className="err">{err}</p>}
            </>
          )}

          {state === "pending" && (
            <>
              <p className="mu" style={{ margin: "0 4px 12px" }}>Sen onay vermeden hiçbir şey yayınlanmaz. Adının nasıl görüneceğini ve her fotoğrafla ne yapılacağını sen seçersin.</p>

              <section className="card">
                <h2>Adın nasıl görünsün?</h2>
                <div className="fl">
                  <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} aria-label="Görünecek ad" />
                  <span className="sm mu">Örneğin sadece baş harflerin: “A.K.”</span>
                </div>
              </section>

              {d.photos.length > 0 && (
                <section className="card">
                  <h2>Fotoğraflar</h2>
                  <p className="sm mu" style={{ marginTop: 0 }}>Her fotoğraf için seç. “Bölge gizle” ile yüzünü, başını ya da istediğin bir yeri kalıcı olarak buzlayabilirsin. Kullanmadığın fotoğraflar silinir.</p>
                  {d.photos.map((p, i) => {
                    const c = choice[p.id] || { mode: "drop" };
                    return (
                      <div key={p.id} className="ph-row">
                        {editing === p.id ? (
                          <BlurEditor src={p.url}
                            onCancel={() => setEditing(null)}
                            onDone={(data) => { setChoice({ ...choice, [p.id]: { mode: "blur", data } }); setEditing(null); }} />
                        ) : (
                          <>
                            <img src={c.mode === "blur" && c.data ? c.data : p.url} alt={`Fotoğraf ${i + 1}`} style={{ opacity: c.mode === "drop" ? 0.35 : 1 }} /> {/* eslint-disable-line @next/next/no-img-element */}
                            <div className="seg3" role="radiogroup" aria-label={`Fotoğraf ${i + 1}`}>
                              {MODES.map(([m, l]) => (
                                <button key={m} type="button" role="radio" aria-checked={c.mode === m} className={c.mode === m ? "on" : ""}
                                  onClick={() => { setChoice({ ...choice, [p.id]: { mode: m, data: m === "blur" ? c.data : undefined } }); if (m === "blur") setEditing(p.id); }}>{l}</button>
                              ))}
                            </div>
                            {c.mode === "blur" && c.data && <button type="button" className="btn block" style={{ minHeight: 40, marginTop: 8 }} onClick={() => setEditing(p.id)}>Gizlenen bölgeyi düzenle</button>}
                          </>
                        )}
                      </div>
                    );
                  })}
                </section>
              )}

              <div className="sec"><h2>Profilde böyle görünecek</h2></div>
              <StudentCard s={{ ...d.card, display_name: name || "…" }} photos={shown} />

              <section className="card">
                <label className="consent"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} /><span>18 yaşından büyüğüm.</span></label>
                <label className="consent" style={{ marginTop: 10 }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>{CONSENT} <a href="/kvkk" target="_blank" style={{ color: "inherit" }}>KVKK Aydınlatma Metni</a></span></label>
                <button className="btn pri block" style={{ marginTop: 14 }} disabled={busy} onClick={approve}>{busy ? "Kaydediliyor…" : "Onaylıyorum, yayınlansın"}</button>
                <button className="btn block" style={{ marginTop: 8 }} disabled={busy} onClick={() => remove("reject")}>İstemiyorum, sil</button>
                {err && <p className="err" style={{ marginBottom: 0 }}>{err}</p>}
              </section>
            </>
          )}
        </>
      )}

      <style>{`
        .ph-row { padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--ln); }
        .ph-row:last-child { border-bottom: 0; margin-bottom: 0; }
        .ph-row img { display: block; width: 100%; border-radius: 14px; margin-bottom: 10px; }
        .seg3 { display: flex; background: var(--sf2); border: 1px solid var(--ln); border-radius: 14px; padding: 4px; }
        .seg3 button { flex: 1; min-height: 40px; border: 0; background: none; border-radius: 10px; color: var(--mu2); font-weight: 600; cursor: pointer; font-size: 14px; }
        .seg3 button.on { background: #fff; color: #000; }
        .consent { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; color: var(--mu2); cursor: pointer; }
        .consent input { width: 20px; height: 20px; margin-top: 2px; accent-color: #fff; flex: none; }
      `}</style>
    </main>
  );
}
