import { articles, UPDATED } from "@/content/rehber";
import { brand } from "@/config/brand";
import SiteNav from "@/components/SiteNav";
import AdSlot from "@/components/AdSlot";

export const metadata = {
  title: `Rehber: Antrenörlük belgesi, sporcu lisansı ve deneme sınavı | ${brand.name}`,
  description: "Fitness antrenörlük belgesi nasıl alınır, sporcu lisansı nasıl çıkarılır? Resmi kaynaklara dayalı rehberler ve ücretsiz deneme sınavı.",
};

export default function Rehber() {
  return (
    <main className="wrap">
      <header className="top"><a className="logo" href="/">{brand.name}</a><a className="pill" href="/onizle">Profilini oluştur</a></header>
      <h1 style={{ fontSize: 40, margin: "6px 4px 6px" }}>Rehber</h1>
      <p className="mu" style={{ margin: "0 4px 16px" }}>Belgeni al, lisansını çıkar, sınava hazırlan. Resmi kaynaklardan derlendi; son kontrol {UPDATED}.</p>

      <a className="card rh-quiz" href="/rehber/deneme">
        <span className="pill" style={{ background: "#3a2a0c", color: "#f3c76b", border: 0 }}>Ücretsiz</span>
        <h2 style={{ fontSize: 26, margin: "10px 0 6px" }}>Antrenörlük deneme sınavı</h2>
        <p className="mu" style={{ margin: 0 }}>Mevzuat, anatomi, antrenman ve beslenmeden 15 soru. Cevabını hemen gör, açıklamasını oku.</p>
        <span className="btn pri block" style={{ marginTop: 14 }}>Denemeyi başlat</span>
      </a>

      <AdSlot placement="rehber" />

      {articles.map((a) => (
        <a key={a.slug} className="card rh-item" href={`/rehber/${a.slug}`}>
          <div className="sm mu">{a.tag} · {a.minutes} dk okuma</div>
          <h2 style={{ fontSize: 22, margin: "6px 0" }}>{a.title}</h2>
          <p className="mu" style={{ margin: 0 }}>{a.summary}</p>
        </a>
      ))}

      <style>{`
        .rh-item, .rh-quiz { display: block; text-decoration: none; }
        .rh-quiz { background: radial-gradient(120% 90% at 100% 0, rgba(212,162,76,.22), transparent 60%), var(--sf); }
      `}</style>
      <SiteNav active="rehber" />
    </main>
  );
}
