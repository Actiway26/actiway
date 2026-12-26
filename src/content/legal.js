// Yasal metinler. Veri sorumlusu bilgileri değişirse (ör. şirket kurulursa) sadece CONTROLLER'ı güncelleyin.
export const CONTROLLER = {
  name: "Halil Furkan Balcı (ActiWay)",
  email: "h.furkanbalci11@hotmail.com",
  site: "actiway.vercel.app",
};
export const LEGAL_UPDATED = "13 Aralık 2026";

// Blok türleri: p, h2, ul
export const kvkk = {
  title: "KVKK Aydınlatma Metni ve Gizlilik",
  intro: `Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun ("KVKK") 10. maddesi uyarınca, ${CONTROLLER.site} adresindeki ActiWay platformunu kullanan kişileri, kişisel verilerinin nasıl işlendiği hakkında bilgilendirmek için hazırlanmıştır.`,
  blocks: [
    { t: "h2", x: "1. Veri sorumlusu" },
    { t: "p", x: `Veri sorumlusu: ${CONTROLLER.name}. Kişisel verilerinle ilgili her türlü soru ve talep için ${CONTROLLER.email} adresine yazabilirsin.` },

    { t: "h2", x: "2. Hangi verileri işliyoruz?" },
    { t: "ul", x: [
      "Hesap bilgileri: e-posta adresi ve şifre (şifren şifrelenmiş olarak saklanır, biz göremeyiz).",
      "Profil bilgileri: adın, kısa linkin, rolün, branşın, şehrin, biyografin, profil ve müsabaka fotoğrafların, müsabaka dereceleri, sponsorlar, sertifikalar, paketler, müsaitlik saatleri ve profilinde herkese açık olarak paylaşmayı seçtiğin telefon, e-posta ve Instagram bilgileri. İsteğe bağlı olarak verdiğin doğum yılı profilinde gösterilmez; yalnızca yaş dağılımı istatistiği için kullanılır.",
      "Profil önizleme formu: adın, telefonun ve/veya e-postan, rolün, branşın, şehrin ve formda yazdığın profil taslağı. Önizlemede seçtiğin fotoğraf sunucularımıza yüklenmez; yalnızca kendi cihazında görünür.",
      "Öğrenci vitrini: antrenörün eklediği görünecek ad (baş harfler olabilir), yaş, başlangıç noktası, hedef, süre, gelişim maddeleri, yorum ve fotoğraflar; öğrencinin onay kaydı (onay zamanı, onay metni, cihaz/tarayıcı bilgisi ve IP adresi).",
      "Teknik veriler: güvenlik ve hata takibi için sunucu kayıtları (IP adresi, tarayıcı bilgisi, işlem zamanı).",
      "Doğrulama ve şikâyetler: mavi tik için yüklediğin belge yalnızca yönetici tarafından incelenir, profilinde yayınlanmaz ve karar verildikten sonra silinir. Bir profili bildirdiğinde seçtiğin sebep ve yazdığın açıklama kaydedilir; bildirilen kişiye kimin bildirdiği gösterilmez.",
      "Kullanım sayıları: profillerin günlük toplam görüntülenme ve program talebi sayıları ile reklamların gösterim ve tıklama sayıları. Bu sayılar kimin baktığını kaydetmez; aynı ziyaretin tekrar sayılmaması için tarayıcında o güne ait bir işaret tutulur.",
    ] },

    { t: "h2", x: "3. Verileri hangi amaçlarla işliyoruz?" },
    { t: "ul", x: [
      "Hesabını oluşturmak, giriş yapmanı ve şifre işlemlerini sağlamak",
      "Profilini, vitrinini ve dijital kartvizitini (NFC/QR) yayınlamak",
      "Profil önizleme formu ile bize ulaşan kişilerle üyelik hakkında iletişime geçmek",
      "Öğrenci vitrinini öğrencinin onayıyla yayınlamak ve onayın kaydını tutmak",
      "Platformun güvenliğini sağlamak, kötüye kullanımı önlemek ve hataları gidermek",
      "Yasal yükümlülüklerimizi yerine getirmek ve yetkili kurumların taleplerini karşılamak",
    ] },

    { t: "h2", x: "4. Hukuki sebepler" },
    { t: "ul", x: [
      "Üyelik sözleşmesinin kurulması ve ifası (KVKK m. 5/2-c): hesap ve profil işlemleri.",
      "Açık rıza (KVKK m. 5/1): profil önizleme formunda iletişim izni ve öğrenci vitrininde öğrencinin bilgilerinin ve fotoğraflarının yayınlanması. Öğrenci kartlarında kilo değişimi gibi sağlıkla ilişkili sayılabilecek bilgiler bulunabileceğinden bu bilgiler yalnızca öğrencinin açık rızasıyla yayınlanır (KVKK m. 6).",
      "Meşru menfaat (KVKK m. 5/2-f): güvenlik kayıtları ve kötüye kullanımın önlenmesi.",
      "Hukuki yükümlülük (KVKK m. 5/2-ç): mevzuatın gerektirdiği hâllerde.",
      "İlgili kişinin kendisi tarafından alenileştirilmiş olması (KVKK m. 5/2-d): profilinde herkese açık olarak paylaşmayı seçtiğin bilgiler.",
    ] },

    { t: "h2", x: "5. Toplama yöntemi" },
    { t: "p", x: "Verilerin; kayıt, profil düzenleme, profil önizleme ve öğrenci onay formlarına senin (veya öğrenci kartında antrenörün ve öğrencinin) yazdığı bilgilerle, yüklenen dosyalarla ve sitenin kullanımı sırasında otomatik olarak oluşan teknik kayıtlarla elektronik ortamda toplanır." },

    { t: "h2", x: "6. Verileri kimlerle paylaşıyoruz?" },
    { t: "ul", x: [
      "Profilinde herkese açık olarak yayınladığın bilgiler, profil linkini açan veya kartını okutan herkes tarafından görülebilir.",
      "Hizmet sağlayıcılarımız: veritabanı, dosya depolama ve kimlik doğrulama için Supabase (sunucular Almanya/Frankfurt'ta) ve sitenin yayınlanması için Vercel. Bu şirketler verileri yalnızca hizmet sunmak için ve bizim talimatımızla işler.",
      "Yetkili kamu kurum ve kuruluşları: yasal olarak zorunlu olduğu hâllerde.",
      "Verilerini satmıyor, reklam amacıyla üçüncü kişilerle paylaşmıyoruz.",
    ] },
    { t: "p", x: "Hizmet sağlayıcılarımızın sunucuları yurt dışında bulunduğundan verilerin yurt dışına aktarılması söz konusudur. Bu aktarım, KVKK'nın 9. maddesinde öngörülen usul ve güvencelere uygun olarak yapılır." },

    { t: "h2", x: "7. Ne kadar süre saklıyoruz?" },
    { t: "ul", x: [
      "Hesap ve profil bilgileri: hesabın açık kaldığı sürece. Hesabını silmek istediğinde bilgilerin silinir.",
      "Profil önizleme formu (aday kayıtları): iletişim iznini geri alana kadar ve her durumda en geç 6 ay; bu süre dolunca kayıt otomatik olarak silinir.",
      "Öğrenci kartları ve onay kayıtları: kart yayında olduğu sürece. Öğrenci onayını geri çektiğinde veya antrenör kartı sildiğinde kart, fotoğraflar ve onay kaydı silinir. Öğrencinin seçmediği ya da reddettiği fotoğraflar hemen silinir.",
      "Teknik kayıtlar: güvenlik amacıyla gereken süre boyunca.",
    ] },

    { t: "h2", x: "8. Çerezler ve yerel depolama" },
    { t: "p", x: "ActiWay reklam veya takip çerezi kullanmaz. Yalnızca sitenin çalışması için gerekli olan bilgileri tarayıcının yerel depolamasında tutarız: giriş yaptığında oturum bilgin ve profil önizleme formunu doldurduysan, hesap oluşturduğunda aktarılmak üzere taslağın. Bu bilgileri tarayıcı ayarlarından silebilirsin; ancak oturum bilgisini silersen yeniden giriş yapman gerekir." },

    { t: "h2", x: "9. Hakların (KVKK m. 11)" },
    { t: "ul", x: [
      "Kişisel verilerinin işlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme",
      "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme",
      "Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme",
      "Eksik veya yanlış işlenmişse düzeltilmesini isteme",
      "KVKK m. 7'deki şartlar çerçevesinde silinmesini veya yok edilmesini isteme",
      "Düzeltme ve silme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme",
      "Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonuç çıkmasına itiraz etme",
      "Kanuna aykırı işleme nedeniyle zarara uğrarsan zararın giderilmesini talep etme",
    ] },
    { t: "p", x: `Bu haklarını kullanmak için talebini, kimliğini doğrulayabileceğimiz bilgilerle birlikte ${CONTROLLER.email} adresine iletebilirsin. Talebini en geç 30 gün içinde ücretsiz olarak sonuçlandırırız. Açık rızaya dayanan işlemler için rızanı her zaman geri alabilirsin: profil önizleme formu için bize e-posta göndermen, öğrenci kartı için onay bağlantındaki "Onayımı geri çek" butonunu kullanman yeterlidir.` },
  ],
};

export const terms = {
  title: "Kullanım Şartları",
  intro: `Bu şartlar, ${CONTROLLER.site} adresindeki ActiWay platformunun kullanımını düzenler. Platformu kullanarak bu şartları kabul etmiş olursun.`,
  blocks: [
    { t: "h2", x: "1. Hizmet" },
    { t: "p", x: "ActiWay; sporcu, antrenör ve salonların dijital profil oluşturmasını, müsabaka ve öğrenci vitrini sunmasını, paketlerini tanıtmasını ve NFC/QR kartla profillerini paylaşmasını sağlayan bir platformdur. Hizmetin kapsamı zaman içinde değişebilir." },

    { t: "h2", x: "2. Hesap" },
    { t: "ul", x: [
      "Hesap açmak için 18 yaşından büyük olmalısın.",
      "Verdiğin bilgilerin doğru olmasından ve şifreni güvende tutmaktan sen sorumlusun.",
      "Başka biri adına veya başkasının kimliğine bürünerek hesap açamazsın.",
    ] },

    { t: "h2", x: "3. Paylaştığın içerik" },
    { t: "ul", x: [
      "Yüklediğin içeriklerin (fotoğraf, logo, metin) haklarına sahip olmalı ya da paylaşmak için izin almış olmalısın. İçeriğin sahipliği sende kalır; profilinde gösterebilmemiz için bize bu içerikleri platformda yayınlama izni vermiş olursun.",
      "Başka kişilerin fotoğraflarını veya bilgilerini, o kişilerin izni olmadan paylaşamazsın. Öğrenci kartları ancak öğrencinin kendi onayıyla yayınlanır.",
      "Çıplaklık, müstehcenlik, şiddet, nefret söylemi, yanıltıcı veya hukuka aykırı içerik yükleyemezsin.",
      "Hastalık tedavisi, ilaç bıraktırma gibi sağlık iddialarında ve \"garantili sonuç\" vaatlerinde bulunamazsın.",
      "Sahip olmadığın derece, belge veya unvanları sahipmiş gibi gösteremezsin. Doğrulama rozeti, belgelerin kontrol edildikten sonra verilir ve gerekirse geri alınabilir.",
    ] },

    { t: "h2", x: "4. Antrenörler ve salonlar" },
    { t: "p", x: "Antrenörlük hizmeti veren kullanıcılar, mevzuatın gerektirdiği belge ve izinlere sahip olmaktan ve verdikleri hizmetten kendileri sorumludur. ActiWay, kullanıcılar arasındaki hizmet ilişkisinin tarafı değildir; randevu ve bilgi talepleri doğrudan kullanıcılar arasında iletilir." },

    { t: "h2", x: "5. İçeriklerin kaldırılması" },
    { t: "p", x: "Bu şartlara veya hukuka aykırı olduğunu tespit ettiğimiz ya da hak sahibinin bildirdiği içerikleri kaldırabilir, ilgili hesabı askıya alabilir veya kapatabiliriz. Bir içeriği bildirmek için bize e-posta gönderebilirsin." },

    { t: "h2", x: "6. Sorumluluk" },
    { t: "p", x: "Platformu kesintisiz ve hatasız sunmak için çalışırız; ancak kesinti veya hata olmayacağını garanti edemeyiz. Kullanıcıların paylaştığı içeriklerden ve kullanıcılar arasındaki ilişkilerden ActiWay sorumlu değildir; yürürlükteki mevzuatın zorunlu kıldığı sorumluluklar saklıdır." },

    { t: "h2", x: "7. Ücretler" },
    { t: "p", x: "Platform şu an ücretsiz deneme aşamasındadır. Ücretli üyelik ve online ödeme başladığında fiyatlar ve koşullar ayrıca duyurulacak; ücretli bir hizmeti kabul etmeden önce sana açıkça gösterilecektir." },

    { t: "h2", x: "8. Hesabın kapatılması" },
    { t: "p", x: "Hesabını istediğin zaman kapatabilirsin; bunun için bize e-posta göndermen yeterlidir. Hesabın kapatıldığında profilin yayından kaldırılır ve verilerin KVKK Aydınlatma Metni'ndeki sürelere göre silinir." },

    { t: "h2", x: "9. Değişiklikler ve iletişim" },
    { t: "p", x: `Bu şartları güncelleyebiliriz; önemli değişiklikleri platformda duyururuz. Sorular için: ${CONTROLLER.email}. Bu şartlar Türkiye Cumhuriyeti hukukuna tabidir.` },
  ],
};
