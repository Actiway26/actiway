"use client";
import { Icon } from "./icons";

// iOS tarzı yüzen, yarı saydam alt menü
export default function TabBar({ tabs, active, onChange }) {
  return (
    <nav className="tabbar" aria-label="Profil menüsü">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          className={active === t.key ? "on" : ""}
          aria-current={active === t.key ? "page" : undefined}
          onClick={() => onChange(t.key)}
        >
          {Icon[t.icon]}
          <span>{t.label}</span>
        </button>
      ))}
      <style>{`
        .tabbar { position: fixed; left: 50%; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 30;
          display: flex; gap: 2px; padding: 6px; border-radius: 32px; width: min(460px, calc(100vw - 20px));
          background: rgba(30,30,32,.62); backdrop-filter: blur(28px) saturate(190%); -webkit-backdrop-filter: blur(28px) saturate(190%);
          border: 1px solid rgba(255,255,255,.12); box-shadow: 0 12px 40px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.08); }
        .tabbar button { flex: 1; display: grid; justify-items: center; gap: 3px; padding: 8px 2px 7px; border: 0; background: transparent; border-radius: 24px;
          color: rgba(235,235,245,.6); font-size: 11px; font-weight: 600; cursor: pointer; transition: background .25s, color .25s; }
        .tabbar button svg { width: 24px; height: 24px; stroke: currentColor; fill: none; stroke-width: 1.7; }
        .tabbar button.on { background: rgba(255,255,255,.16); color: #fff; }
        .tabbar button:active { transform: scale(.96); }
      `}</style>
    </nav>
  );
}
