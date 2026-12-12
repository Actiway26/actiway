// ActiWay Rehber içerikleri. Bilgiler resmi kaynaklardan derlenmiştir;
// "updated" tarihinde kontrol edilmiştir. Mevzuat değişirse burayı güncelleyin.
// Blok türleri: p, h2, ul, steps, note, warn

export const UPDATED = "12 Aralık 2026";

export const articles = [
  {
    slug: "antrenor-belgesi-nasil-alinir",
    title: "Fitness antrenörü olmak: Antrenörlük belgesi nasıl alınır?",
    summary: "Kademeler, şartlar, temel eğitim sınavı ve uygulama kursu. Belgeye giden yolu adım adım anlattık.",
    minutes: 6,
    tag: "Antrenörlük",
    blocks: [
      { t: "p", x: "Türkiye'de vücut geliştirme ve fitness alanında antrenörlük belgesi, Gençlik ve Spor Bakanlığı'nın Antrenör Eğitimi Yönetmeliği'ne göre ve Türkiye Vücut Geliştirme, Fitness ve Bilek Güreşi Federasyonu (TVGFBF) aracılığıyla verilir. Belgesi olan antrenör, salonlarda yasal olarak çalışabilir, sporcularını resmi yarışmalara götürebilir ve öğrencilerinin gözünde güven kazanır." },
      { t: "note", x: "Federasyon 2026'da, zorunlu antrenörlük belgesi ve kulüp yeterliliği olmadan faaliyet gösteren salon ve antrenörlere yönelik ülke çapında denetim başlattığını duyurdu. Belgesiz çalışmak artık daha riskli." },

      { t: "h2", x: "Beş kademe var" },
      { t: "ul", x: [
        "1. Kademe – Yardımcı Antrenör",
        "2. Kademe – Temel Antrenör",
        "3. Kademe – Kıdemli Antrenör",
        "4. Kademe – Başantrenör",
        "5. Kademe – Teknik Direktör",
      ] },
      { t: "p", x: "Çoğu kişi 1. kademeyle başlar. Üst kademelere geçmek için belirli süre beklemek gerekir: 2. kademe için 1. kademe belgesinin üzerinden en az 1 yıl geçmesi; 3, 4 ve 5. kademeler için ise bir alt kademe belgesinden sonra en az 2 yıl geçmesi ve bu sürede en az 2 gelişim seminerine katılmış olmak gerekir." },

      { t: "h2", x: "Kimler başvurabilir?" },
      { t: "ul", x: [
        "En az 18 yaşında olmak",
        "En az lise veya dengi okul mezunu olmak",
        "Federasyonun istediği sağlık şartlarını taşımak",
        "Yönetmelikte sayılan kasıtlı suçlardan mahkûmiyeti bulunmamak",
        "Son 3 yılda belirli sınırları aşan disiplin cezası almamış olmak",
      ] },

      { t: "h2", x: "Adım adım belge süreci" },
      { t: "steps", x: [
        ["Temel eğitime başvur", "Teorik eğitim Bakanlık tarafından, uzaktan eğitimle Anadolu Üniversitesi üzerinden yürütülüyor. Başvurular dönem dönem açılır ve e-Devlet → Gençlik ve Spor Bakanlığı → Spor Bilgi Sistemi üzerinden yapılır."],
        ["Temel eğitim sınavını geç", "Sınav modüller hâlinde yapılır; her modülden 100 üzerinden en az 60 almak gerekir. Kaldığın modüllere ilk kayıttan itibaren 2 yıl içinde tekrar girebilirsin. Başarılı sonuç 4 yıl geçerlidir."],
        ["Uygulama kursunu takip et", "Federasyon ve il müdürlükleri farklı şehirlerde 1. ve 2. kademe uygulama kursları açar. Kurs duyurusu çıkınca başvuru yine e-Devlet → Spor Bilgi Sistemi → Spor Elemanı → Kurs Başvurusu adımlarıyla yapılır. Kurs ücreti ve istenen belgeler (ör. hastaneden alınan sağlık raporu) duyuruda yazar."],
        ["Uygulama sınavını geç", "Kursta devamsızlık toplam ders saatinin %10'unu geçemez. Her dersten 100 üzerinden en az 70 almak gerekir."],
        ["Belgeni al", "Başarılı olan adaylara belge, federasyona yapılan başvuru üzerine Bakanlık onayıyla verilir."],
      ] },

      { t: "h2", x: "Muafiyetler: Herkes sıfırdan başlamıyor" },
      { t: "ul", x: [
        "Spor bilimleri alanında lisans mezunları, temel eğitimden muaf tutulur; uzmanlık dalını belgeleyenler uygulama eğitimiyle daha üst kademeden belge alabilir.",
        "Spor lisesi mezunları, eğitim gördükleri dalda yardımcı antrenörlük belgesi alabilir.",
        "Uluslararası derecesi olan milli sporcular, derecelerine göre bazı kademelerde muafiyetten yararlanır. Dereceler e-Devlet → Spor Bilgi Sistemi → Millilik İşlemleri bölümünde kayıtlı olmalıdır.",
      ] },

      { t: "h2", x: "ActiWay ipucu" },
      { t: "p", x: "Belgeni aldığında profiline \"Eğitimler ve sertifikalar\" bölümünden ekle. Öğrenciler ve salonlar belgeli antrenörü tercih ediyor; belgeni doğrulattığında profilinde onay rozeti görünür." },
      { t: "warn", x: "Kurs tarihleri, kontenjanlar ve ücretler her dönem değişir. Başvurmadan önce federasyonun ve Gençlik ve Spor Bakanlığı'nın güncel duyurularını kontrol et." },
    ],
    sources: [
      ["Antrenör Eğitimi Yönetmeliği (güncel metin)", "https://www.lexpera.com.tr/mevzuat/yonetmelikler/antrenor-egitimi-yonetmeligi"],
      ["Gençlik ve Spor Bakanlığı – Antrenör Eğitimi Yönetmeliği (PDF)", "https://shgm.gsb.gov.tr/Public/Edit/images/SHGM/012014/Mevzuat/Yönetmelik/ANTRENOR EGITIMI YONETMELIGI.pdf"],
      ["Spor bilimleri, spor lisesi ve konservatuvar mezunlarının hak ve muafiyetleri", "https://sporegitim.gsb.gov.tr/Sayfalar/3675/2882/spor-bilimleri-spor-lisesi-ve-konservatuar-mezunlarinin-hak-ve-muafiyetleri.aspx"],
      ["Anadolu Üniversitesi – Antrenör Temel Eğitimi Sınavı başvuru kılavuzu (2026 Bahar)", "https://www.anadolu.edu.tr/uploads/anadolu/ckfinder/web/files/sinav-hizmetleri/Antrenor_Temel_Egitim_Sinavi_Basvuru_Kilavuzu_19_04_2026.pdf"],
      ["DHA – TVGFBF Başkanı: Belgesi olmayan tesislere gitmeyin", "https://www.dha.com.tr/spor/tvgfbf-baskani-girgin-belgesi-olmayan-tesislere-gitmeyin-2797179"],
    ],
  },

  {
    slug: "sporcu-lisansi-nasil-cikarilir",
    title: "Yarışmaya çıkmak için sporcu lisansı nasıl çıkarılır?",
    summary: "Lisans neden zorunlu, nereden alınır, sağlık raporunda Ağustos 2026'da ne değişti?",
    minutes: 4,
    tag: "Sporcu",
    blocks: [
      { t: "p", x: "Resmi bir vücut geliştirme veya fitness yarışmasına katılmak için lisanslı sporcu olman gerekir. Bu, 3289 sayılı Gençlik ve Spor Hizmetleri Kanunu'nun açık bir kuralıdır: lisansı olmayan sporcu yarışmaya katılamaz." },

      { t: "h2", x: "Lisans için adımlar" },
      { t: "steps", x: [
        ["Sağlık belgeni hazırla", "Önce e-Devlet ya da Sağlık Bakanlığı sistemi üzerinden \"Spora Katılım Sağlık Durumu Değerlendirme Formu\"nu doldur. Sistem seni hekime yönlendirirse sporcu sağlık raporu, yönlendirmezse sağlık durum belgesi düzenlenir."],
        ["Spor Bilgi Sistemi'ne gir", "e-Devlet'te \"Spor Bilgi Sistemi\" araması yapıp Gençlik ve Spor Bakanlığı uygulamasına geç. Lisans işlemleri buradan yürür."],
        ["İl müdürlüğü veya il temsilcisiyle tamamla", "Bazı illerde sporcu bilgi formu gibi ek belgeler istenebilir. Federasyonun il temsilcisi lisans işlemlerinde yardımcı olur; yarışma duyurularında da bu belirtilir."],
        ["Her sezon vizeni yaptır", "Vücut geliştirme ve fitnesste sezon 1 Ocak – 31 Aralık'tır. Lisansını bir sezondan uzun kullanacaksan her sezon vize yaptırman gerekir."],
      ] },

      { t: "h2", x: "Ağustos 2026: Sağlık raporunda yeni dönem" },
      { t: "ul", x: [
        "11 Ağustos 2026'da yürürlüğe giren yönetmelikle sporcu sağlık raporu 3 yıl, sağlık durum belgesi 1 yıl geçerli hâle geldi.",
        "Raporu Sağlık Bakanlığı hastaneleri, üniversite hastaneleri, aile hekimleri ve yetkili özel sağlık kuruluşları düzenleyebiliyor.",
        "Rapor ve belgelere e-Devlet üzerinden erişilebiliyor.",
      ] },

      { t: "h2", x: "Yarışma türleri" },
      { t: "p", x: "Federasyon yarışmaları resmi ve özel olarak ikiye ayrılır. Resmi yarışmalar uluslararası federasyonun (IFBB) kurallarına göre yapılır. Özel bir yarışma düzenlemek için ise federasyondan izin almak zorunludur. Katılacağın yarışmanın federasyon takviminde olup olmadığını kontrol et." },

      { t: "h2", x: "ActiWay ipucu" },
      { t: "p", x: "Yarışmadan sonra dereceni ve fotoğraflarını profilindeki Vitrin sekmesine ekle. Kartını okutan herkes başarılarını tek ekranda görür." },
      { t: "warn", x: "İstenen belgeler il ve yarışmaya göre değişebilir. Başvurmadan önce gençlik ve spor il müdürlüğünü veya federasyonun il temsilcisini ara." },
    ],
    sources: [
      ["Gençlik ve Spor Bakanlığı hizmetleri (e-Devlet)", "https://turkiye.gov.tr/genclik-ve-spor-bakanligi"],
      ["Sporcu Sağlık Raporu ve Sağlık Durum Belgesi Yönetmeliği – Özet", "https://www.alomaliye.com/2026/08/11/sporcu-saglik-raporlari-yonetmeligi-ozet/"],
      ["Yeni Asır – Sporcu raporlarında yeni dönem", "https://www.yeniasir.com.tr/gundem/2026/08/12/sporcu-raporlarinda-yeni-donem-basladi"],
      ["Vücut Geliştirme ve Fitness Yarışma Talimatı", "https://shgm.gsb.gov.tr/Public/images/SGM/Federasyon/VUCUT%20GELISTIRME%20VE%20FITNE.pdf"],
    ],
  },

  {
    slug: "temel-egitim-sinavina-hazirlik",
    title: "Antrenör temel eğitim sınavına nasıl hazırlanılır?",
    summary: "Sınav nasıl işliyor, nelere çalışmalı, nasıl pratik yapmalı? Kısa bir çalışma planı.",
    minutes: 3,
    tag: "Sınav",
    blocks: [
      { t: "p", x: "Temel eğitim, antrenörlük belgesinin teorik ayağıdır ve uzaktan eğitimle yürütülür. Sınav çevrim içi yapılır; adaylar Anadolu Üniversitesi'nin e-sınav sistemine giriş yapar." },
      { t: "h2", x: "Bilmen gereken kurallar" },
      { t: "ul", x: [
        "Sınav modüllerden oluşur; her modülden 100 üzerinden en az 60 gerekir.",
        "Kaldığın modüllere, ilk kayıttan itibaren 2 yıl içinde tekrar girebilirsin; süre dolarsa kaydın silinir.",
        "Başarılı olduğun sınav sonucu 4 yıl geçerlidir. Bu sürede uygulama kursuna katılmalısın.",
      ] },
      { t: "h2", x: "4 haftalık çalışma planı" },
      { t: "steps", x: [
        ["1. hafta: Temeller", "Anatomi ve kas-iskelet sistemi: ana kas grupları, eklem hareketleri, kasların görevleri."],
        ["2. hafta: Antrenman bilgisi", "Antrenman ilkeleri (aşamalı yüklenme, özgüllük, toparlanma), enerji sistemleri, kuvvet ve dayanıklılık yöntemleri."],
        ["3. hafta: Beslenme ve sağlık", "Makro besinler ve enerji değerleri, sıvı dengesi, sakatlıktan korunma, ilk yardımın temelleri, dopingle mücadele."],
        ["4. hafta: Deneme ve tekrar", "Her gün kısa denemeler çöz, yanlışlarını not al ve o konuları tekrar et."],
      ] },
      { t: "note", x: "ActiWay deneme sınavı, bu konulardan derlenmiş özgün sorulardan oluşur. Resmi sınav soruları değildir; ama hangi konuda eksiğin olduğunu görmene yardım eder." },
    ],
    sources: [
      ["Antrenör Eğitimi Yönetmeliği (güncel metin)", "https://www.lexpera.com.tr/mevzuat/yonetmelikler/antrenor-egitimi-yonetmeligi"],
      ["Türkiye Triatlon Federasyonu – Antrenör temel eğitim sınavı duyurusu", "https://www.triatlon.org.tr/2023/3-antrenor-temel-egitim-sinavi-1099.html"],
    ],
    cta: "deneme",
  },
];

// Özgün deneme soruları (ActiWay tarafından hazırlanmıştır; resmi sınav sorusu değildir)
export const quiz = [
  { q: "Antrenör Eğitimi Yönetmeliği'ne göre antrenörlük belgeleri kaç kademede verilir?", o: ["3", "4", "5", "6"], a: 2, e: "Yardımcı antrenörden teknik direktöre kadar beş kademe vardır." },
  { q: "Antrenör temel eğitim sınavında bir modülden başarılı sayılmak için 100 üzerinden en az kaç puan gerekir?", o: ["50", "60", "70", "80"], a: 1, e: "Temel eğitimde her modül için geçme puanı 60'tır." },
  { q: "Uygulama eğitiminde bir dersten başarılı olmak için en az kaç puan gerekir?", o: ["50", "60", "70", "85"], a: 2, e: "Uygulama eğitiminde dersler 100 üzerinden değerlendirilir ve en az 70 gerekir." },
  { q: "Uygulama kursunda devamsızlık sınırı nedir?", o: ["Toplam ders saatinin %5'i", "Toplam ders saatinin %10'u", "Toplam ders saatinin %20'si", "Devamsızlık sınırı yoktur"], a: 1, e: "Devamsızlık toplam ders saatinin %10'unu aşarsa adayın kursla ilişiği kesilir." },
  { q: "1. kademe belgesini alan biri 2. kademe uygulama eğitimine en erken ne zaman katılabilir?", o: ["Hemen", "6 ay sonra", "1 yıl sonra", "2 yıl sonra"], a: 2, e: "Temel antrenörlük için yardımcı antrenörlük belgesinden sonra en az 1 yıl geçmesi gerekir." },
  { q: "Antrenör kursu başvuruları hangi sistem üzerinden yapılır?", o: ["e-Devlet – Spor Bilgi Sistemi", "e-Nabız", "ÖSYM AİS", "MEB e-Okul"], a: 0, e: "Kurs başvuruları e-Devlet'teki Gençlik ve Spor Bakanlığı Spor Bilgi Sistemi üzerinden yapılır." },
  { q: "Kısa süreli, maksimal bir eforun (yaklaşık ilk 10 saniye) enerjisini ağırlıklı olarak hangi sistem karşılar?", o: ["Oksidatif (aerobik) sistem", "ATP-PC (fosfojen) sistemi", "Yağ oksidasyonu", "Ketojenik sistem"], a: 1, e: "Çok kısa ve yüksek şiddetli işlerde enerji en hızlı kaynaktan, ATP ve kreatin fosfat depolarından sağlanır." },
  { q: "1 gram yağ yaklaşık kaç kilokalori enerji verir?", o: ["4", "7", "9", "12"], a: 2, e: "Protein ve karbonhidrat gram başına yaklaşık 4, yağ yaklaşık 9 kilokalori verir." },
  { q: "Kasların gelişmeye devam etmesi için yüklenmenin zamanla kademeli olarak artırılması hangi ilkedir?", o: ["Özgüllük", "Aşamalı yüklenme", "Geri dönüşüm", "Bireysellik"], a: 1, e: "Aşamalı (progresif) yüklenme ilkesi, vücudu sürekli yeni bir uyarana zorlamayı ifade eder." },
  { q: "Biceps brachii kasının temel görevi nedir?", o: ["Dirsek ekstansiyonu", "Dirsek fleksiyonu", "Omuz abdüksiyonu", "Diz fleksiyonu"], a: 1, e: "Biceps, dirseği büker (fleksiyon) ve ön kolu dışa çevirmeye (supinasyon) yardım eder." },
  { q: "Karvonen yönteminde \"kalp atım rezervi\" nasıl hesaplanır?", o: ["Maksimal nabız + dinlenik nabız", "Maksimal nabız − dinlenik nabız", "220 − dinlenik nabız", "Dinlenik nabız × 2"], a: 1, e: "Kalp atım rezervi, maksimal nabızdan dinlenik nabız çıkarılarak bulunur; hedef nabız bu değerin yüzdesine dinlenik nabız eklenerek hesaplanır." },
  { q: "Alışılmadık bir antrenmandan sonra ortaya çıkan gecikmiş kas ağrısı genellikle ne zaman en yoğun hissedilir?", o: ["Antrenman sırasında", "İlk 1 saatte", "24–72 saat sonra", "1 hafta sonra"], a: 2, e: "Gecikmiş kas ağrısı (DOMS) tipik olarak 1–3 gün içinde zirve yapar." },
  { q: "Isınmanın temel amacı aşağıdakilerden hangisidir?", o: ["Kas glikojenini tüketmek", "Vücut ısısını ve kaslara giden kan akışını artırmak", "Kalp atımını düşürmek", "Kası yorarak sakatlığı önlemek"], a: 1, e: "Isınma vücut ısısını ve kan akışını artırarak vücudu yüklenmeye hazırlar." },
  { q: "Sporda yasaklı maddeler listesini yayımlayan uluslararası kuruluş hangisidir?", o: ["IFBB", "WADA", "FIFA", "UNESCO"], a: 1, e: "Dünya Dopingle Mücadele Ajansı (WADA), yasaklı listeyi en az yılda bir güncelleyerek yayımlar." },
  { q: "Resmi bir vücut geliştirme yarışmasına katılabilmek için sporcunun neye sahip olması zorunludur?", o: ["Antrenörlük belgesine", "Sporcu lisansına", "Üniversite diplomasına", "Sponsor sözleşmesine"], a: 1, e: "3289 sayılı Kanun'a göre sporcuların yarışmalara katılabilmesi için lisans almaları şarttır." },
];
