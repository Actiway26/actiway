"use client";
import { useEffect, useRef, useState } from "react";

// Fotoğrafta istenen bölgeleri (yüz, baş, vücut) kalıcı olarak pikselleştirir.
// Sonuç JPEG'e "gömülür"; orijinal görüntü sunucuda saklanmaz.
// src: görsel adresi, onDone(dataUrl), onCancel()
export default function BlurEditor({ src, onDone, onCancel }) {
  const wrap = useRef(null);
  const [img, setImg] = useState(null);
  const [boxes, setBoxes] = useState([{ x: 0.3, y: 0.05, w: 0.4, h: 0.3 }]); // oranlar (0–1)
  const [sel, setSel] = useState(0);
  const drag = useRef(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => setImg(i);
    i.onerror = () => setErr("Fotoğraf açılamadı. Sayfayı yenileyip tekrar deneyin.");
    i.src = src;
  }, [src]);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function start(e, i, mode) {
    e.preventDefault(); e.stopPropagation();
    setSel(i);
    const r = wrap.current.getBoundingClientRect();
    drag.current = { i, mode, sx: e.clientX, sy: e.clientY, b: { ...boxes[i] }, r };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    const d = drag.current; if (!d) return;
    const dx = (e.clientX - d.sx) / d.r.width, dy = (e.clientY - d.sy) / d.r.height;
    setBoxes((bs) => bs.map((b, j) => {
      if (j !== d.i) return b;
      if (d.mode === "move") return { ...b, x: clamp(d.b.x + dx, 0, 1 - b.w), y: clamp(d.b.y + dy, 0, 1 - b.h) };
      return { ...b, w: clamp(d.b.w + dx, 0.08, 1 - b.x), h: clamp(d.b.h + dy, 0.06, 1 - b.y) };
    }));
  }
  const end = () => { drag.current = null; };

  function apply() {
    try {
      const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
      const W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0, W, H);
      const t = document.createElement("canvas"); const tg = t.getContext("2d");
      for (const b of boxes) {
        const x = Math.round(b.x * W), y = Math.round(b.y * H), w = Math.round(b.w * W), h = Math.round(b.h * H);
        const cells = 7; // çok kaba pikselleştirme: yüz tanınmaz
        t.width = Math.max(1, Math.round(cells * w / Math.max(w, h))); t.height = Math.max(1, Math.round(cells * h / Math.max(w, h)));
        tg.imageSmoothingEnabled = true;
        tg.drawImage(c, x, y, w, h, 0, 0, t.width, t.height);
        g.imageSmoothingEnabled = false;
        g.drawImage(t, 0, 0, t.width, t.height, x, y, w, h);
      }
      onDone(c.toDataURL("image/jpeg", 0.85));
    } catch {
      setErr("Fotoğraf işlenemedi. Sayfayı yenileyip tekrar deneyin.");
    }
  }

  return (
    <div className="be">
      <p className="sm mu" style={{ margin: "0 0 10px" }}>Kutuyu gizlemek istediğin yerin (yüz, baş, dövme vb.) üstüne sürükle, sağ alt köşesinden büyüt. Gerekirse kutu ekle.</p>
      {err && <p className="err">{err}</p>}
      {img && (
        <div ref={wrap} className="be-stage" onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          <img src={src} alt="" draggable={false} /> {/* eslint-disable-line @next/next/no-img-element */}
          {boxes.map((b, i) => (
            <div key={i} className={`be-box ${i === sel ? "on" : ""}`}
              style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
              onPointerDown={(e) => start(e, i, "move")}>
              <span className="be-h" onPointerDown={(e) => start(e, i, "size")} />
            </div>
          ))}
        </div>
      )}
      <div className="two" style={{ marginTop: 10 }}>
        <button type="button" className="btn" onClick={() => { setBoxes([...boxes, { x: 0.35, y: 0.4, w: 0.3, h: 0.2 }]); setSel(boxes.length); }}>+ Kutu ekle</button>
        <button type="button" className="btn" disabled={boxes.length < 2} onClick={() => { setBoxes(boxes.filter((_, j) => j !== sel)); setSel(0); }}>Seçili kutuyu sil</button>
      </div>
      <div className="two" style={{ marginTop: 10 }}>
        <button type="button" className="btn" onClick={onCancel}>Vazgeç</button>
        <button type="button" className="btn pri" disabled={!img} onClick={apply}>Gizle ve kaydet</button>
      </div>
      <style>{`
        .be-stage { position: relative; touch-action: none; user-select: none; border-radius: 14px; overflow: hidden; }
        .be-stage img { display: block; width: 100%; height: auto; pointer-events: none; }
        .be-box { position: absolute; border: 2px dashed rgba(255,255,255,.9); background: rgba(0,0,0,.55); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-radius: 8px; cursor: move; }
        .be-box.on { border-color: var(--gold); border-style: solid; }
        .be-h { position: absolute; right: -12px; bottom: -12px; width: 26px; height: 26px; border-radius: 99px; background: var(--gold); border: 3px solid #000; cursor: nwse-resize; }
      `}</style>
    </div>
  );
}
