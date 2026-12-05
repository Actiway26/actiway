"use client";
import { useEffect, useRef, useState } from "react";

// Kendiliğinden yana kayan fotoğraf şeridi (sonraki fotoğrafın kenarı görünür).
// 3,5 sn'de bir kayar; parmakla dokununca 7 sn durur; "hareketi azalt" ayarında kaymaz.
export default function Carousel({ photos, title }) {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);
  const pauseUntil = useRef(0);

  const step = () => {
    const el = ref.current;
    if (!el || !el.children[0]) return 0;
    return el.children[0].getBoundingClientRect().width + 10;
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const w = step();
      if (w) setIdx(Math.min(el.children.length - 1, Math.round(el.scrollLeft / w)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = null;
    if (!reduce && photos.length > 1) {
      timer = setInterval(() => {
        if (document.hidden || Date.now() < pauseUntil.current) return;
        const w = step();
        const cur = Math.round(el.scrollLeft / w);
        const next = (cur + 1) % el.children.length;
        el.scrollTo({ left: next * w, behavior: "smooth" });
      }, 3500);
    }
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (timer) clearInterval(timer);
    };
  }, [photos.length]);

  if (!photos.length) {
    return (
      <div className="car">
        <div className="sl empty">{title}</div>
      </div>
    );
  }

  return (
    <>
      <div className="car" ref={ref} onPointerDown={() => (pauseUntil.current = Date.now() + 7000)}>
        {photos.map((src, i) => (
          <div className="sl" key={src + i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${title} fotoğrafı ${i + 1}`} loading={i ? "lazy" : "eager"} />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="dots">
          {photos.map((_, i) => <i key={i} className={i === idx ? "on" : ""} />)}
        </div>
      )}
    </>
  );
}
