import "./globals.css";
import { brand } from "@/config/brand";

export const metadata = {
  title: `${brand.name} – ${brand.slogan}`,
  description: "Sporcu, antrenör ve salonlar için dijital profil, vitrin ve taksitli satış platformu.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brand.colors.bg,
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <div className="tabs">
          <nav>
            <a href="/">Ana sayfa</a>
            <a href="/sporcular">Sporcular</a>
            <a href="/panel">Panelim</a>
          </nav>
        </div>
      </body>
    </html>
  );
}
