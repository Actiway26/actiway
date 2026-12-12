// Ana sayfa, Sporcular ve Panelim sayfalarındaki yüzen alt menü
export default function SiteNav({ active }) {
  const items = [
    ["/", "Ana sayfa", "home"],
    ["/sporcular", "Sporcular", "list"],
    ["/rehber", "Rehber", "rehber"],
    ["/panel", "Panelim", "panel"],
  ];
  return (
    <nav className="sitenav" aria-label="Site menüsü">
      {items.map(([href, label, key]) => (
        <a key={key} href={href} className={active === key ? "on" : ""}>{label}</a>
      ))}
    </nav>
  );
}
