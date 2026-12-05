// Basit çizgi ikonlar (SF Symbols tarzı)
const P = (d) => <path d={d} />;

export const Icon = {
  user: <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" />{P("M4 21c1-4.4 4.2-7 8-7s7 2.6 8 7")}</svg>,
  trophy: <svg viewBox="0 0 24 24">{P("M7 4h10v5a5 5 0 0 1-10 0z")}{P("M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6")}</svg>,
  bag: <svg viewBox="0 0 24 24">{P("M5 8h14l-1 12H6z")}{P("M9 8V6a3 3 0 0 1 6 0v2")}</svg>,
  calendar: <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" />{P("M3 10h18M8 3v4M16 3v4")}</svg>,
  qr: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" />{P("M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3")}</svg>,
  share: <svg viewBox="0 0 24 24">{P("M12 3v12M8 7l4-4 4 4")}{P("M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7")}</svg>,
  pin: <svg viewBox="0 0 24 24">{P("M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z")}<circle cx="12" cy="9.5" r="2.5" /></svg>,
  spark: <svg viewBox="0 0 24 24">{P("M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z")}</svg>,
  instagram: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" /></svg>,
  whatsapp: <svg viewBox="0 0 24 24">{P("M4 20l1.3-4A8 8 0 1 1 8 18.7z")}{P("M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z")}</svg>,
  globe: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" />{P("M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18")}</svg>,
  mail: <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" />{P("M3 7l9 6 9-6")}</svg>,
  contact: <svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3" /><circle cx="12" cy="10" r="3" />{P("M7.5 17c.8-2 2.5-3 4.5-3s3.7 1 4.5 3")}</svg>,
  copy: <svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5" />{P("M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2")}</svg>,
};

export function Verified({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="Doğrulanmış" role="img" style={{ flex: "none" }}>
      <path fill="#d4a24c" d="M12 1.5l2.6 2.2 3.4-.4.9 3.3 3 1.7-1.3 3.2 1.3 3.2-3 1.7-.9 3.3-3.4-.4L12 22.5l-2.6-2.2-3.4.4-.9-3.3-3-1.7 1.3-3.2-1.3-3.2 3-1.7.9-3.3 3.4.4z" />
      <path d="M7.8 12.2l2.8 2.8 5.6-6" stroke="#1a1205" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
