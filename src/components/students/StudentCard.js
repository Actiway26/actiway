"use client";
import Carousel from "@/components/Carousel";
import { goals, placements } from "@/config/brand";

// Öğrenci vitrin kartı. photos: görsel adresleri (hazır URL'ler)
export default function StudentCard({ s, photos = [] }) {
  const pl = s.goal === "stage" && s.placement ? placements[s.placement] : null;
  const who = [s.display_name, s.age ? `${s.age}` : null].filter(Boolean).join(", ");
  return (
    <section className="card stu">
      {photos.length > 0 && <div style={{ marginBottom: 14 }}><Carousel photos={photos} title={s.display_name} /></div>}
      <div className="stu-top">
        <span className="pill">{goals[s.goal] || "Gelişim"}</span>
        {s.duration_weeks ? <span className="pill">{s.duration_weeks} hafta</span> : null}
      </div>
      {s.metrics?.length > 0 && (
        <div className="stu-metrics">
          {s.metrics.map((m, i) => <div key={i}>{m}</div>)}
        </div>
      )}
      {pl && s.competition && (
        <span className="place" style={{ background: pl.bg, color: pl.fg, marginBottom: 10 }}>
          {s.placement === "1" ? "🏆 " : ""}{s.competition} · {pl.label}
        </span>
      )}
      {s.quote && <p className="stu-quote">“{s.quote}”</p>}
      <div className="stu-who">
        <b>{who}</b>
        {s.start_label && <span className="mu"> · {s.start_label}</span>}
      </div>
      <style>{`
        .stu-top { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
        .stu-metrics { display: grid; gap: 6px; margin-bottom: 12px; }
        .stu-metrics div { font-size: 22px; font-weight: 800; line-height: 1.2; }
        .stu-quote { color: var(--mu2); font-size: 16px; margin: 6px 0 12px; white-space: pre-line; }
        .stu-who { font-size: 14px; }
        .stu .place { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 13px; padding: 6px 12px; border-radius: 99px; }
      `}</style>
    </section>
  );
}
