import { brand } from "@/config/brand";
import SiteNav from "@/components/SiteNav";
import AdSlot from "@/components/AdSlot";

const features = [
  ["NFC + QR kart", "Telefona dokundur, profil açılsın."],
  ["Vitrin", "Müsabakalar, fotoğraflar ve dereceler."],
  ["Taksitli satış", "Öğrenci kartıyla taksit yapar."],
  ["Doğrulama rozeti", "Belgeyle onaylı sporcu profili."],
];

const plans = [
  { name: "Sporcu", price: "400 TL", items: ["Profil ve dijital kartvizit", "NFC + QR kart", "Vitrin ve sponsorlar"] },
  { name: "Pro", price: "500 TL", items: ["Sporcu paketindeki her şey", "Paket satışı ve taksit", "Randevu takvimi"] },
];

export default function Home() {
  return (
    <main className="wrap">
      <header className="top">
        <a className="logo" href="/">{brand.name}</a>
        <a className="pill" href="/giris">Giriş yap</a>
      </header>

      <section className="hero">
        <span className="pill">Kartını okut, profilini göster</span>
        <h1 style={{ marginTop: 14 }}>{brand.slogan}</h1>
        <p>
          Profilini oluştur, müsabakalarını ve sponsorlarını göster, paketlerini taksitle sat. NFC ve QR kartın her
          zaman yanında.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="btn pri" href="/onizle">Profilini 1 dakikada gör</a>
          <a className="btn" href="/sporcular">Sporcuları keşfet</a>
        </div>
      </section>

      <div className="sec"><h2>Neler var?</h2></div>
      <div className="two">
        {features.map(([t, d]) => (
          <div className="card" key={t}>
            <h3 style={{ fontSize: 20, marginBottom: 4 }}>{t}</h3>
            <p className="sm mu" style={{ margin: 0 }}>{d}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14 }}><AdSlot placement="home" /></div>
      <a className="card" href="/rehber" style={{ display: "block", textDecoration: "none", marginTop: 14 }}>
        <span className="pill">Rehber</span>
        <h3 style={{ fontSize: 20, margin: "8px 0 4px" }}>Antrenörlük belgesi nasıl alınır?</h3>
        <p className="sm mu" style={{ margin: 0 }}>Adım adım belge süreci, sporcu lisansı ve ücretsiz deneme sınavı.</p>
      </a>

      <div className="sec"><h2>Üyelik</h2><span className="sm mu">aylık, KDV dahil</span></div>
      <div className="two">
        {plans.map((p) => (
          <div className="card" key={p.name}>
            <span className="pill">{p.name}</span>
            <div className="disp" style={{ fontSize: 34, fontWeight: 700, margin: "6px 0" }}>{p.price}</div>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 14, color: "#c9cfdb" }}>
              {p.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <p className="note">Ödeme sistemi yakında. Şu an profil ve vitrin ücretsiz deneme aşamasında.</p>
      <p className="note" style={{ textAlign: "center", marginBottom: 90 }}><a href="/kvkk" style={{ color: "inherit" }}>KVKK Aydınlatma Metni</a> · <a href="/kullanim-sartlari" style={{ color: "inherit" }}>Kullanım Şartları</a></p>
    <SiteNav active="home" />
    </main>
  );
}
