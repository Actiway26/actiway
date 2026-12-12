"use client";
import { useMemo, useState } from "react";
import { quiz } from "@/content/rehber";
import { brand } from "@/config/brand";
import AdSlot from "@/components/AdSlot";

export default function Deneme() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState({}); // soru -> seçilen
  const done = i >= quiz.length;
  const score = useMemo(() => quiz.filter((q, k) => picked[k] === q.a).length, [picked]);
  const q = quiz[i];
  const ans = picked[i];

  async function share() {
    const text = `ActiWay antrenörlük deneme sınavında ${quiz.length} sorudan ${score} doğru yaptım. Sen de dene:`;
    const url = `${window.location.origin}/rehber/deneme`;
    if (navigator.share) { try { await navigator.share({ text, url }); } catch {} return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank", "noopener");
  }

  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/rehber">← Rehber</a></header>

      {!done && (
        <>
          <div className="qz-bar" aria-hidden="true"><i style={{ width: `${(i / quiz.length) * 100}%` }} /></div>
          <div className="sm mu" style={{ margin: "0 4px 8px" }}>Soru {i + 1} / {quiz.length}</div>
          <section className="card">
            <h1 className="qz-q">{q.q}</h1>
            <div className="qz-opts" role="radiogroup" aria-label="Seçenekler">
              {q.o.map((o, k) => {
                const state = ans === undefined ? "" : k === q.a ? "ok" : k === ans ? "bad" : "dim";
                return (
                  <button key={k} role="radio" aria-checked={ans === k} disabled={ans !== undefined} className={`qz-o ${state}`}
                    onClick={() => setPicked({ ...picked, [i]: k })}>
                    <span className="l">{"ABCD"[k]}</span>{o}
                  </button>
                );
              })}
            </div>
            {ans !== undefined && (
              <div className={`qz-exp ${ans === q.a ? "ok" : "bad"}`} role="status">
                <b>{ans === q.a ? "Doğru!" : "Yanlış."}</b> {q.e}
              </div>
            )}
            {ans !== undefined && <button className="btn pri block" style={{ marginTop: 14 }} onClick={() => { setI(i + 1); window.scrollTo({ top: 0 }); }}>{i + 1 < quiz.length ? "Sonraki soru" : "Sonucu gör"}</button>}
          </section>
          <p className="note">Bu sorular ActiWay tarafından hazırlanmış özgün deneme sorularıdır; resmi sınav sorusu değildir.</p>
        </>
      )}

      {done && (
        <>
          <section className="card" style={{ textAlign: "center" }}>
            <div className="sm mu">Sonucun</div>
            <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>{score}<span className="mu" style={{ fontSize: 28 }}> / {quiz.length}</span></div>
            <p className="mu">{score >= 12 ? "Harika! Temel konulara hâkimsin." : score >= 9 ? "İyi gidiyorsun; yanlış yaptığın konuları tekrar et." : "Temelleri tekrar etmekte fayda var; rehberdeki çalışma planına göz at."}</p>
            <div className="two">
              <button className="btn" onClick={() => { setPicked({}); setI(0); }}>Tekrar çöz</button>
              <button className="btn" onClick={share}>Paylaş</button>
            </div>
          </section>
          <AdSlot placement="deneme" />
          <a className="card" href="/onizle" style={{ display: "block", textDecoration: "none" }}>
            <b style={{ fontSize: 20 }}>Belgeni aldığında herkes görsün</b>
            <p className="mu" style={{ margin: "4px 0 12px" }}>Sertifikaların ve öğrencilerinle dijital profilini 1 dakikada oluştur.</p>
            <span className="btn pri block">Profilimi gör</span>
          </a>
          <div className="sec"><h2>Cevaplar</h2></div>
          {quiz.map((x, k) => (
            <section className="card" key={k} style={{ padding: 16 }}>
              <b>{k + 1}. {x.q}</b>
              <p className="sm" style={{ margin: "8px 0 4px", color: picked[k] === x.a ? "#7ee2a1" : "#ff8a80" }}>
                {picked[k] === x.a ? "✓ " : "✗ "}Doğru cevap: {x.o[x.a]}
              </p>
              <p className="sm mu" style={{ margin: 0 }}>{x.e}</p>
            </section>
          ))}
          <a className="btn block" href="/rehber/temel-egitim-sinavina-hazirlik">Çalışma planına git</a>
        </>
      )}

      <style>{`
        .qz-bar { height: 6px; border-radius: 99px; background: var(--sf2); overflow: hidden; margin: 4px 4px 10px; }
        .qz-bar i { display: block; height: 100%; background: var(--gold); transition: width .3s; }
        .qz-q { font-size: 22px; line-height: 1.3; margin: 0 0 16px; }
        .qz-opts { display: grid; gap: 8px; }
        .qz-o { display: flex; gap: 12px; align-items: center; text-align: left; min-height: 54px; padding: 10px 14px; border-radius: 16px; border: 1px solid var(--ln); background: var(--sf2); font-size: 16px; cursor: pointer; color: var(--ink); }
        .qz-o .l { flex: none; width: 28px; height: 28px; border-radius: 99px; display: grid; place-items: center; background: var(--sf3); font-weight: 700; font-size: 14px; }
        .qz-o.ok { border-color: #30d158; background: #0f2e19; }
        .qz-o.ok .l { background: #30d158; color: #000; }
        .qz-o.bad { border-color: #ff453a; background: #3a1512; }
        .qz-o.bad .l { background: #ff453a; color: #000; }
        .qz-o.dim { opacity: .5; }
        .qz-o:disabled { cursor: default; }
        .qz-exp { margin-top: 14px; padding: 12px 14px; border-radius: 14px; line-height: 1.5; color: var(--mu2); background: var(--sf2); border-left: 4px solid #30d158; }
        .qz-exp.bad { border-left-color: #ff453a; }
      `}</style>
    </main>
  );
}
