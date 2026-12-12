import { notFound } from "next/navigation";
import { articles, UPDATED } from "@/content/rehber";
import { brand } from "@/config/brand";
import SiteNav from "@/components/SiteNav";
import AdSlot from "@/components/AdSlot";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  if (!a) return { title: brand.name };
  return { title: `${a.title} | ${brand.name}`, description: a.summary };
}

function Block({ b }) {
  if (b.t === "h2") return <h2 className="ra-h2">{b.x}</h2>;
  if (b.t === "p") return <p className="ra-p">{b.x}</p>;
  if (b.t === "ul") return <ul className="ra-ul">{b.x.map((i) => <li key={i}>{i}</li>)}</ul>;
  if (b.t === "note") return <div className="ra-box">{b.x}</div>;
  if (b.t === "warn") return <div className="ra-box warn">{b.x}</div>;
  if (b.t === "steps") return (
    <ol className="ra-steps">
      {b.x.map(([h, d], i) => (
        <li key={h}><span className="n">{i + 1}</span><div><b>{h}</b><p>{d}</p></div></li>
      ))}
    </ol>
  );
  return null;
}

export default async function Article({ params }) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = articles.filter((x) => x.slug !== slug);
  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/rehber">← Rehber</a></header>
      <article className="card ra">
        <div className="sm mu">{a.tag} · {a.minutes} dk okuma · Son kontrol {UPDATED}</div>
        <h1>{a.title}</h1>
        {a.blocks.map((b, i) => <Block key={i} b={b} />)}
        <h2 className="ra-h2">Kaynaklar</h2>
        <ul className="ra-src">
          {a.sources.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener">{t}</a></li>)}
        </ul>
      </article>

      <AdSlot placement="yazi" />

      <a className="card ra-cta" href="/rehber/deneme">
        <b style={{ fontSize: 20 }}>Kendini dene</b>
        <p className="mu" style={{ margin: "4px 0 12px" }}>15 soruluk ücretsiz antrenörlük deneme sınavı.</p>
        <span className="btn pri block">Denemeyi başlat</span>
      </a>
      <a className="card ra-cta" href="/onizle">
        <b style={{ fontSize: 20 }}>Belgelerini profilinde göster</b>
        <p className="mu" style={{ margin: "4px 0 12px" }}>Sertifikaların, derecelerin ve öğrencilerinle dijital kartını 1 dakikada oluştur.</p>
        <span className="btn block">Profilimi gör</span>
      </a>

      {others.map((o) => (
        <a key={o.slug} className="card ra-cta" href={`/rehber/${o.slug}`}>
          <div className="sm mu">{o.tag}</div>
          <b style={{ fontSize: 18 }}>{o.title}</b>
        </a>
      ))}

      <style>{`
        .ra h1 { font-size: clamp(28px, 7vw, 34px); margin: 8px 0 14px; }
        .ra-h2 { font-size: 22px; margin: 26px 0 10px; }
        .ra-p { color: var(--mu2); line-height: 1.6; margin: 0 0 12px; }
        .ra-ul { color: var(--mu2); line-height: 1.6; padding-left: 20px; margin: 0 0 12px; }
        .ra-ul li { margin-bottom: 6px; }
        .ra-box { background: var(--sf2); border: 1px solid var(--ln); border-left: 4px solid var(--gold); border-radius: 14px; padding: 12px 14px; color: var(--mu2); line-height: 1.5; margin: 12px 0; }
        .ra-box.warn { border-left-color: #ff9f0a; }
        .ra-steps { list-style: none; padding: 0; margin: 0 0 12px; display: grid; gap: 10px; }
        .ra-steps li { display: flex; gap: 12px; background: var(--sf2); border: 1px solid var(--ln); border-radius: 16px; padding: 14px; }
        .ra-steps .n { flex: none; width: 30px; height: 30px; border-radius: 99px; background: #fff; color: #000; display: grid; place-items: center; font-weight: 800; }
        .ra-steps p { margin: 4px 0 0; color: var(--mu2); line-height: 1.5; font-size: 15px; }
        .ra-src { padding-left: 20px; font-size: 14px; line-height: 1.6; }
        .ra-src a { color: var(--mu2); }
        .ra-cta { display: block; text-decoration: none; }
      `}</style>
      <SiteNav active="rehber" />
    </main>
  );
}
