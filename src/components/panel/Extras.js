"use client";
import { useEffect, useState } from "react";
import { publicUrl } from "@/lib/supabase";

// Fotoğrafı küçültüp yükler; yolu döndürür
export async function uploadImage(sb, uid, file, prefix, max = 1200) {
  const blob = await new Promise((resolve) => {
    const img = new Image();
    const u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => { URL.revokeObjectURL(u); resolve(b); }, "image/jpeg", 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
    img.src = u;
  });
  if (!blob) throw new Error("Görsel okunamadı");
  const path = `${uid}/${prefix}-${Date.now()}.jpg`;
  const { error } = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw error;
  return path;
}

function FileBtn({ label, onFile, disabled }) {
  return (
    <label className="btn" style={{ position: "relative", overflow: "hidden", minHeight: 42 }}>
      {label}
      <input type="file" accept="image/*" disabled={disabled} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
    </label>
  );
}

function ItemRow({ img, title, sub, onDelete, extra }) {
  return (
    <div className="row">
      <span className="ico" style={img ? { backgroundImage: `url(${publicUrl(img)})` } : undefined}>{img ? "" : (title || "?").slice(0, 2).toUpperCase()}</span>
      <span style={{ flex: 1 }}><b>{title}</b>{sub && <span className="sub">{sub}</span>}</span>
      {extra}
      <button className="iconbtn" onClick={onDelete} aria-label={`${title} sil`}>✕</button>
    </div>
  );
}

// Basit liste düzenleyici: sponsorlar, sertifikalar, programlar
export function ListEditor({ sb, uid, table, title, fields, imgField, imgLabel, rowTitle, rowSub, toRow, ok, fail, order = "sort_order" }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(Object.fromEntries(fields.map((f) => [f.k, f.def ?? ""])));
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const { data } = await sb.from(table).select("*").eq("profile_id", uid).order(order);
    setItems(data || []);
  };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    const row = { profile_id: uid, ...toRow(form) };
    if (order === "sort_order") row.sort_order = items.length;
    const { error } = await sb.from(table).insert(row);
    setBusy(false);
    if (error) return fail(`${title} eklenemedi: ${error.message}`);
    setForm(Object.fromEntries(fields.map((f) => [f.k, f.def ?? ""])));
    await load(); ok(`${title} eklendi.`);
  }
  async function del(it) {
    if (!window.confirm(`"${rowTitle(it)}" silinsin mi?`)) return;
    const { error } = await sb.from(table).delete().eq("id", it.id);
    if (error) return fail("Silinemedi: " + error.message);
    if (imgField && it[imgField]) await sb.storage.from("avatars").remove([it[imgField]]);
    await load(); ok("Silindi.");
  }
  async function setImg(it, file) {
    setBusy(true);
    try {
      const path = await uploadImage(sb, uid, file, table);
      const { error } = await sb.from(table).update({ [imgField]: path }).eq("id", it.id);
      if (error) throw error;
      if (it[imgField]) await sb.storage.from("avatars").remove([it[imgField]]);
      await load(); ok("Görsel yüklendi.");
    } catch (er) { fail("Görsel yüklenemedi: " + er.message); }
    setBusy(false);
  }

  return (
    <section className="card">
      <h2 style={{ fontSize: 22 }}>{title}</h2>
      {items.length === 0 && <p className="mu sm" style={{ marginTop: -6 }}>Henüz eklenmedi.</p>}
      {items.map((it) => (
        <ItemRow key={it.id} img={imgField ? it[imgField] : null} title={rowTitle(it)} sub={rowSub(it)} onDelete={() => del(it)}
          extra={imgField && <FileBtn label={imgLabel} disabled={busy} onFile={(f) => setImg(it, f)} />} />
      ))}
      <details style={{ marginTop: 12 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, padding: "6px 0" }}>+ Yeni ekle</summary>
        <form className="form" style={{ marginTop: 10 }} onSubmit={add}>
          {fields.map((f) => (
            <div className="fl" key={f.k}>
              <label htmlFor={`${table}-${f.k}`}>{f.label}</label>
              {f.type === "textarea"
                ? <textarea id={`${table}-${f.k}`} value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />
                : f.type === "select"
                  ? <select id={`${table}-${f.k}`} value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                  : <input id={`${table}-${f.k}`} type={f.type || "text"} required={f.required} inputMode={f.inputMode} placeholder={f.ph}
                      value={form[f.k]} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />}
            </div>
          ))}
          <button className="btn pri" disabled={busy}>Ekle</button>
          {imgField && <p className="note" style={{ margin: 0 }}>Ekledikten sonra "{imgLabel}" ile görsel yükleyebilirsiniz.</p>}
        </form>
      </details>
    </section>
  );
}

// Müsait saatler: haftalık tablo
const DORD = [1, 2, 3, 4, 5, 6, 0];
const DN = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
const hh = (h) => String(h).padStart(2, "0") + ":00";

export function AvailabilityEditor({ sb, uid, ok, fail }) {
  const [sel, setSel] = useState({});
  const [dur, setDur] = useState("60");
  const [loc, setLoc] = useState("gym");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    sb.from("availability").select("*").eq("profile_id", uid).then(({ data }) => {
      const s = {};
      (data || []).forEach((a) => { s[`${a.weekday}-${parseInt(a.start_time, 10)}`] = true; });
      setSel(s);
      if (data?.[0]) { setDur(String(data[0].duration_min)); setLoc(data[0].location); }
    });
  }, [sb, uid]);
  const n = Object.values(sel).filter(Boolean).length;

  async function save() {
    setBusy(true);
    const rows = Object.entries(sel).filter(([, v]) => v).map(([k]) => {
      const [d, h] = k.split("-").map(Number);
      return { profile_id: uid, weekday: d, start_time: hh(h), duration_min: Number(dur), location: loc };
    });
    const { error: e1 } = await sb.from("availability").delete().eq("profile_id", uid);
    const { error: e2 } = rows.length ? await sb.from("availability").insert(rows) : { error: null };
    setBusy(false);
    if (e1 || e2) return fail("Kaydedilemedi: " + (e1 || e2).message);
    ok(`Takvim kaydedildi: haftada ${rows.length} ders saati.`);
  }

  return (
    <section className="card">
      <h2 style={{ fontSize: 22 }}>Müsait saatlerim</h2>
      <p className="mu sm" style={{ marginTop: -6 }}>Kutulara dokunarak ders saatlerinizi açın. Öğrenciler profilinizdeki Randevu sekmesinden bu saatleri görür.</p>
      <div className="two" style={{ marginBottom: 12 }}>
        <div className="fl"><label htmlFor="av-d">Ders süresi</label>
          <select id="av-d" value={dur} onChange={(e) => setDur(e.target.value)}><option value="45">45 dk</option><option value="60">60 dk</option><option value="90">90 dk</option></select></div>
        <div className="fl"><label htmlFor="av-l">Ders yeri</label>
          <select id="av-l" value={loc} onChange={(e) => setLoc(e.target.value)}><option value="gym">Salonda</option><option value="online">Online</option><option value="both">Salon + online</option></select></div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "40px repeat(7, minmax(36px, 1fr))", gap: 4, minWidth: 320 }}>
          <span />
          {DORD.map((d) => <span key={d} className="sm mu" style={{ textAlign: "center" }}>{DN[d]}</span>)}
          {HOURS.map((h) => [
            <span key={`h${h}`} className="sm mu" style={{ alignSelf: "center" }}>{hh(h)}</span>,
            ...DORD.map((d) => {
              const k = `${d}-${h}`;
              return (
                <button key={k} type="button" aria-label={`${DN[d]} ${hh(h)}`} aria-pressed={!!sel[k]}
                  onClick={() => setSel({ ...sel, [k]: !sel[k] })}
                  style={{ height: 34, borderRadius: 8, border: "1px solid var(--ln)", background: sel[k] ? "var(--gold)" : "var(--sf2)", cursor: "pointer" }} />
              );
            }),
          ])}
        </div>
      </div>
      <p className="note">{n ? `Haftada ${n} ders saati seçili.` : "Henüz saat seçilmedi."}</p>
      <button className="btn pri block" disabled={busy} onClick={save}>Takvimi kaydet</button>
    </section>
  );
}
