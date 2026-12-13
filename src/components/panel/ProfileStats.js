"use client";
import { useEffect, useState } from "react";

const nf = (n) => new Intl.NumberFormat("tr-TR").format(n || 0);
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };

// Panel: profil ziyaretleri ve program ilgisi + profilde gösterme ayarları
export default function ProfileStats({ sb, uid, showViews, showInterest, onChange, ok, fail }) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    sb.from("profile_stats").select("day, views, interest").eq("profile_id", uid).gte("day", daysAgo(29))
      .then(({ data }) => setRows(data || []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);
  const sum = (k, since) => rows.filter((r) => r.day >= since).reduce((a, r) => a + r[k], 0);
  const v7 = sum("views", daysAgo(6)), v30 = sum("views", daysAgo(29));
  const i7 = sum("interest", daysAgo(6)), i30 = sum("interest", daysAgo(29));

  async function toggle(field, val) {
    const { error } = await sb.from("profiles").update({ [field]: val }).eq("id", uid);
    if (error) return fail("Kaydedilemedi: " + error.message);
    onChange(field, val);
    ok(val ? "Profilinde gösterilecek." : "Artık sadece sen göreceksin.");
  }

  const Sw = ({ on, set, label }) => (
    <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, fontSize: 14, cursor: "pointer", marginTop: 8 }}>
      <span className="mu">{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} style={{ width: 22, height: 22, accentColor: "#fff" }} />
    </label>
  );

  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <b style={{ fontSize: 18 }}>Profil istatistiklerin</b>
      <div className="pst">
        <div><b>{nf(v7)}</b><span>Görüntülenme · 7 gün</span></div>
        <div><b>{nf(v30)}</b><span>Görüntülenme · 30 gün</span></div>
        <div><b>{nf(i7)}</b><span>Program talebi · 7 gün</span></div>
        <div><b>{nf(i30)}</b><span>Program talebi · 30 gün</span></div>
      </div>
      <p className="sm mu" style={{ margin: "0 0 4px" }}>Program talebi: profilinden bir programa “Bilgi al” ya da randevuya “Randevu iste” diyen kişi sayısı. Kendi ziyaretlerin sayılmaz; kimin baktığı kaydedilmez.</p>
      <Sw on={showViews} set={(v) => toggle("show_views", v)} label="Görüntülenme sayısını profilimde göster" />
      <Sw on={showInterest} set={(v) => toggle("show_interest", v)} label="Program talebi sayısını profilimde göster" />
      <style>{`.pst { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 12px 0; } .pst div { background: var(--sf2); border-radius: 14px; padding: 12px; } .pst b { display: block; font-size: 24px; } .pst span { font-size: 12px; color: var(--mu); }`}</style>
    </div>
  );
}
