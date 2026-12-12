// Marka ayarları: ad, slogan ve renkler sadece burada.
// Marka adı veya renkler değişirse yalnızca bu dosyayı güncelleyin.
export const brand = {
  name: "ActiWay",
  slogan: "Sporcunun dijital kimliği tek kartta",
  tagline: "Introduce More Creatively",
  colors: {
    bg: "#0b0d12",
    surface: "#141821",
    surface2: "#1b2030",
    line: "#262d3b",
    ink: "#f2f4f8",
    muted: "#9aa3b2",
    accent1: "#22d3c5",
    accent2: "#8b5cf6",
    gold: "#e8b64a",
  },
};

export const placements = {
  "1": { label: "Şampiyon", short: "1.", bg: "#e8b64a", fg: "#1a1205" },
  "2": { label: "İkinci", short: "2.", bg: "#c0c7d1", fg: "#14171d" },
  "3": { label: "Üçüncü", short: "3.", bg: "#cd8a52", fg: "#1a0f05" },
  finalist: { label: "Finalist", short: "F", bg: "#4b5568", fg: "#ffffff" },
  participant: { label: "Katılım", short: "K", bg: "#2b3242", fg: "#c9cfdb" },
};

export const roles = {
  athlete: "Sporcu",
  coach: "Antrenör",
  gym: "Salon",
};

export const branches = [
  "Fitness",
  "Klasik Fizik",
  "Vücut Geliştirme",
  "Crossfit",
  "Atletizm",
  "Dövüş Sporları",
];

// Öğrenci vitrini: öğrencinin hedefi
export const goals = {
  weight_loss: "Kilo verme",
  muscle: "Kas kazanma",
  strength: "Güç artışı",
  mobility: "Hareketlilik ve duruş",
  conditioning: "Kondisyon",
  health: "Sağlıklı yaşam ve alışkanlık",
  stage: "Müsabakaya hazırlık",
};

// Antrenör profilinde "Kimlerle çalışıyorum" etiketleri
export const audiences = [
  "Yeni başlayanlar",
  "Kilo verme",
  "Sağlıklı yaşam",
  "Güç ve kas gelişimi",
  "Kadınlara özel",
  "Online koçluk",
  "Müsabakaya hazırlık",
];

export const vitrinModes = {
  competitions: "Müsabakalarım",
  students: "Öğrencilerim",
  both: "İkisi birden",
};
