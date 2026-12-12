import { brand } from "@/config/brand";
import { CONTROLLER, LEGAL_UPDATED } from "@/content/legal";
import SiteNav from "@/components/SiteNav";

export default function LegalPage({ doc }) {
  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a></header>
      <article className="card lg">
        <div className="sm mu">Son güncelleme: {LEGAL_UPDATED}</div>
        <h1>{doc.title}</h1>
        <p className="lg-p">{doc.intro}</p>
        {doc.blocks.map((b, i) =>
          b.t === "h2" ? <h2 key={i}>{b.x}</h2>
          : b.t === "ul" ? <ul key={i}>{b.x.map((x) => <li key={x}>{x}</li>)}</ul>
          : <p key={i} className="lg-p">{b.x}</p>
        )}
        <p className="sm mu" style={{ marginTop: 24 }}>İletişim: <a href={`mailto:${CONTROLLER.email}`}>{CONTROLLER.email}</a></p>
      </article>
      <p className="note" style={{ textAlign: "center" }}><a href="/kvkk">KVKK Aydınlatma Metni</a> · <a href="/kullanim-sartlari">Kullanım Şartları</a></p>
      <style>{`
        .lg h1 { font-size: clamp(26px, 7vw, 32px); margin: 8px 0 12px; }
        .lg h2 { font-size: 19px; margin: 24px 0 8px; }
        .lg-p, .lg ul { color: var(--mu2); line-height: 1.6; margin: 0 0 10px; }
        .lg ul { padding-left: 20px; }
        .lg li { margin-bottom: 6px; }
        .lg a, .note a { color: var(--mu2); }
      `}</style>
      <SiteNav />
    </main>
  );
}
