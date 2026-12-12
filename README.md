# UstaGöster

> Aracınızdaki sesi anlatın, o sesi daha önce susturmuş ustayı bulun.

**UstaGöster**, araç sahiplerinin araçlarında duydukları sesleri veya gözlemledikleri belirtileri günlük dille aktararak benzer arızaları daha önce gidermiş ve video kaydını paylaşmış oto tamir ustalarıyla eşleşmesini sağlayan bir web uygulaması prototipidir.

Uygulama; **Müşteri** ve **Usta** deneyimlerini tek bir ekranda, yan yana iki mobil cihaz simülasyonu ve sol panelde yer alan 5 aşamalı canlı akış göstergesiyle sunar. Herhangi bir harici `npm` paketi gerektirmez; doğrudan yerleşik Node.js modülleri ve yalın HTML, CSS ve JavaScript ile çalışır.

---

## Temel Özellikler

### Müşteri Deneyimi
- **Etkileşimli Arıza Tarifi:** Üstten görünüşlü araç şeması üzerinden bir veya birden fazla bölge (*Ön sol*, *Ön sağ*, *Direksiyon*, *Motor*, *Arka sol*, *Arka sağ*) seçilebilir. En fazla 3 belirti (*Tık tık ses*, *Vuruntu*, *Cızırtı*, *Uğultu*, *Titreme*, *Bir yana çekme*, *Hararet*, *Marş basmıyor*) ve en fazla 3 durum (*Virajda*, *Kasiste*, *Frende*, *Hızlanınca*, *Soğukken*) işaretlenebilir. Metin girişi isteğe bağlıdır.
- **Sesli Giriş Desteği (Varsayılan Olarak Kapalı):** `public/parcalar.js` dosyasındaki `MIKROFON` sabiti `true` olarak ayarlandığında, `Web Speech API` (`tr-TR`) destekleyen tarayıcılarda konuşarak şikâyet girişi yapılabilir.
- **Anlam Tabanlı Yapay Zekâ Eşleştirmesi:** Yapay zekâ katmanı, birebir kelime eşleşmesi yerine şikâyetin bağlamsal anlamını değerlendirir (örneğin *"tık tık"* ile *"takırtı"* ifadelerini ilişkilendirir). Birden fazla arıza bildirildiğinde her biri için uygun kayıt aranır, sonucu değiştirecek kritik bir bilgi eksikse tek bir açıklayıcı takip sorusu yöneltilir ve her eşleşen kartta **"Neden bu usta?"** açıklaması sunulur.
- **Olası Nedenler ("Ne olabilir?"):** Şikâyete yol açabilecek 2 ila 4 olası neden; parça adı, ilişkili belirti, teknik terimin günlük dille açıklaması ve ustanın kontrol yöntemiyle birlikte listelenir. Bu bölüm bilgilendirme amaçlıdır ve kesin teşhis niteliği taşımaz.
- **Çift Katmanlı Güvenlik Uyarısı:** Fren arızası, direksiyon kilitlenmesi, hararet, duman veya yakıt kokusu gibi sürüş güvenliğini tehdit eden durumlarda güvenlik uyarısı gösterilir. Yapay zekâ servisine ulaşılamaması hâlinde düzenli ifade tabanlı sabit tehlike denetimi devreye girer.
- **OBD-II Arıza Kodu Entegrasyonu:** Şikâyet veya yanıt metninde `P0480` gibi OBD-II kodları yer aldığında en fazla 3 benzersiz kod yerel veri setinden çözümlenerek eşleştirme bağlamına eklenir ve bilgi kartı olarak görüntülenir.
- **Çift Taraflı Gizlilik:** Usta talebi kabul edene kadar müşteriye ustanın adı, işletme adı, adresi, telefonu ve video bağlantısı iletilmez; yalnızca semt, deneyim süresi, uzmanlık alanı, puan/yorumlar, arıza özeti, eşleşme gerekçesi ve tahmini fiyat aralığı gösterilir. Aynı şekilde kabul öncesinde müşterinin adı ve telefonu da ustadan gizlenir.
- **Tekrar Talep Kısıtı:** Aynı müşteri (ad ve telefon numarasındaki rakamlar üzerinden ayırt edilir), aynı ustada yanıt bekleyen bir talebi bulunduğu sürece yeni talep oluşturamaz.
- **Kabul Sonrası İletişim ve Çift Taraflı Ziyaret Onayı:** Talep kabul edildiğinde iletişim bilgileri, önceden doldurulmuş WhatsApp mesaj bağlantısı ve benzer tamire ait YouTube videosu açılır. Ziyaret; müşterinin *"Ustaya gittim"*, ustanın ise tahsilat sonrası *"Müşteri geldi, ödemeyi aldım"* onayı vermesiyle sıradan bağımsız olarak doğrulanır.
- **Doğrulanmış Puanlama ve Sıralama:** Her iki tarafın onayıyla doğrulanan işler için müşteri, yalnızca bir kez 1–5 yıldız aralığında puan verebilir, hazır değerlendirme ifadelerini seçebilir ve yorum yazabilir. Yorumlar, müşterinin yalnızca ilk adı ve *"Doğrulanmış iş"* etiketiyle yayımlanır. Arama sonuçları önce uyum düzeyine (`yüksek` > `orta`), aynı uyum düzeyinde ise doğrulanmış iş sayısına göre sıralanır; yıldız puanı sıralamayı etkilemez.

### Usta Deneyimi
- **Talepler:** Gelen müşteri talepleri; belirti özeti, şikâyet metni, araç bölge şeması ve eşleşmeyi sağlayan tamir kaydıyla görüntülenir. İş başına ek ücret uygulanmaz. Kabul edilen işlerin ziyaret doğrulama süreci bu ekrandan takip edilir.
- **Videolarım ve Taslak Kart Oluşturma:** Usta, YouTube video bağlantısını (`watch`, `youtu.be`, `shorts`, `embed`, `live` biçimleri desteklenir) ve kısa anlatımını (veya video transkriptini) paylaşır. Sunucu videoyu YouTube oEmbed üzerinden doğrular, yapay zekâ taslak arıza kartını oluşturur; usta gerekli düzenlemeleri yaparak kaydı yayımlar. İnceleme ve müşteri sayaçları, görünürlük durumu ve silme işlemi bu sekmede yönetilir.
- **Video Görünürlük Denetimi:** Eklenen videolar varsayılan olarak yalnızca talebi kabul edilen müşterilere gösterilir. Usta, dilediği zaman videoyu diğer ustaların çözüm aramalarına açabilir veya kapatabilir. Bu ayar YouTube üzerindeki gizliliği değiştirmez; videonun YouTube platformunda gizli kalması için *"Liste dışı"* (Unlisted) olarak yüklenmesi gerekir.
- **Çözüm Ara:** Usta, karşılaştığı bir arıza belirtisini veya OBD-II kodunu aratarak yalnızca diğer ustalara açılmış tamir videolarına erişebilir. Bu modda olası nedenler, ölçüm ve ayrıştırma kontrollerini içerecek şekilde usta perspektifinden sunulur.
- **Profil ve Abonelik Yönetimi:** İşletme bilgileri, uzmanlık alanı, toplam video incelemesi ve gelen müşteri sayıları, doğrulanmış iş adedi, abonelik durumu ve müşteri yorumları bu sekmede yer alır.

### Abonelik Modeli (Demo Simülasyonu)
- Tüm ustalar ilk 3 ay ücretsiz **Premium** deneme süresiyle başlar.
- Deneme süresi veya aylık hak dolduğunda sunulan aylık paketler şunlardır:
  - **Başlangıç:** 299 TL / ay (10 iş kabulü)
  - **Profesyonel:** 599 TL / ay (30 iş kabulü)
  - **Premium:** 999 TL / ay (sınırsız iş kabulü)
- Süre veya kabul hakkı dolduğunda usta müşteri aramalarında gösterilmez, yeni talep alamaz ve bekleyen talepleri kabul edemez; mevcut kabul edilmiş işlere erişim sürer.
- Satın alma akışı simülasyon niteliğindedir; gerçek tahsilat veya otomatik yenileme yapılmaz. Deneme sonu senaryosu *"Paketleri gör → Demo · 3 ay sonrasını göster"* seçeneğiyle incelenebilir.

### Demo Kontrol Paneli
- Sol kenar çubuğunda 5 aşamalı canlı süreç takibi yer alır.
- Sağdaki mobil ekranda görüntülenen usta hesabı anlık olarak değiştirilebilir.
- **Demoyu sıfırla** işlemi; bellekteki talepleri, yeni puanları ve etkileşim sayaçlarını temizler, tüm ustaların 3 aylık ücretsiz deneme süresini yeniden başlatır. Eklenmiş videolar ve görünürlük ayarları korunur.

---

## Sistem Gereksinimleri

- **Node.js 20 veya üzeri:** Yerleşik `node:http`, `node:fs`, `node:path`, `node:crypto`, `node:child_process`, `node:test`, `fetch` ve `AbortSignal.timeout` arayüzleri kullanılır. Harici bağımlılık bulunmamaktadır.
- **Antigravity CLI (`agy`) *(İsteğe Bağlı)*:** Yapay zekâ tabanlı anlam eşleştirmesi ve video kartı çıkarımı için oturumu açık `agy` CLI gereklidir. `agy` bulunamaz veya zaman aşımına uğrarsa (45 saniye), uygulama otomatik olarak Türkçe eş anlamlı kök tabanlı **yedek eşleştirme** mekanizmasına geçer ve bu durumu arayüzde bildirir.

---

## Kurulum ve Çalıştırma

Herhangi bir paket kurulumu gerekmeden sunucu doğrudan başlatılabilir:

```bash
node server.js
```

Sunucu başlatıldıktan sonra tarayıcı üzerinden aşağıdaki adrese erişilebilir:

```text
http://localhost:4173
```

### Testlerin Çalıştırılması

Yerleşik Node.js test koşucusu ile tüm birim ve entegrasyon testlerini çalıştırmak için:

```bash
node --test
```

### Ortam Değişkenleri

Sunucu aşağıdaki ortam değişkenleriyle yapılandırılabilir:

| Değişken | Varsayılan Değer | Açıklama |
| --- | --- | --- |
| `PORT` | `4173` | HTTP sunucusunun dinleyeceği port numarası |
| `HOST` | `127.0.0.1` | Sunucunun bağlanacağı ağ adresi |
| `AI_MODEL` | `claude-sonnet-5-5-low` | `agy` CLI çağrılarında kullanılacak dil modeli |
| `AGY_PATH` | `~/AppData/Local/agy/bin/agy.exe` | Antigravity CLI (`agy`) çalıştırılabilir dosya yolu |
| `ABONELIK_DOSYA` | `data/abonelikler.json` | Usta abonelik kayıtlarının tutulduğu JSON dosya yolu |

Örnek (macOS veya Linux ortamında `PATH` üzerindeki `agy` ile çalıştırma):

```bash
AGY_PATH=agy PORT=4173 node server.js
```

---

## Proje Yapısı

```text
.
├── server.js            # HTTP sunucusu, API uç noktaları, gizlilik filtreleri, abonelik ve kapak proxy'si
├── ai.js                # Antigravity CLI (agy) entegrasyonu, JSON şemaları, önbellek, yedek eşleştirme ve tehlike uyarısı
├── kaynaklar.js         # Yerel OBDex kod çözümleme ve NHTSA araç kaydı sorgu istemcisi
├── abonelik.test.js     # Abonelik paketleri, deneme süresi, kota ve sıralama testleri
├── kaynaklar.test.js    # OBDex çevrimdışı eşleştirme ve NHTSA hata toleransı testleri
├── puan.test.js         # Doğrulanmış iş ve tekil puanlama kuralları testleri
├── talep.test.js        # Kişi bazlı tekrar talep kısıtı testleri
├── uyari.test.js        # Sabit tehlike uyarısı (regex) testleri
├── data/
│   ├── db.json          # Örnek ustalar, başlangıç yorumları ve tamir video kayıtları
│   ├── obdex.json       # Yerel OBD-II arıza kodları veri seti (9.533 kayıt)
│   └── abonelikler.json # Çalışma zamanında oluşturulan abonelik dosyası (Git tarafından izlenmez)
└── public/
    ├── index.html       # Çift mobil ekranlı ana demo arayüzü
    ├── style.css        # Arayüz stilleri ve duyarlı (responsive) yerleşim kuralları
    ├── temel.js         # DOM oluşturma yardımcıları, API istemcisi, bildirim ve fiyat biçimlendirme
    ├── parcalar.js      # Ortak bileşenler (SVG ikonlar, araç şeması, sesli giriş, OBD/NHTSA kartları, oynatıcı)
    ├── musteri.js       # Müşteri ekranları, arama, talep gönderme, ziyaret onayı ve puanlama akışı
    └── usta.js          # Usta sekmeleri (Talepler, Videolarım, Çözüm ara, Profil) ve abonelik ekranları
```

---

## API Uç Noktaları

| Metot ve Yol | Açıklama |
| --- | --- |
| `GET /api/ustalar` | Sağ paneldeki seçici için usta listesini (`id`, `ad`, `semt`) döndürür |
| `GET /api/usta?id=...` | Seçili ustanın profilini, abonelik bilgisini, doğrulanmış iş sayısını, videolarını ve taleplerini döndürür |
| `GET /api/taleplerim` | Müşterinin oluşturduğu talepleri listeler (kabul edilmemiş taleplerde usta kimliği gizlidir) |
| `POST /api/esles` | Müşteri şikâyetine veya usta çözüm aramasına göre en fazla 4 benzer tamir kaydı, olası nedenler, OBD-II kartları ve uyarı döndürür |
| `POST /api/analiz` | YouTube bağlantısını oEmbed ile doğrular ve yapay zekâ aracılığıyla taslak arıza kartı oluşturur |
| `POST /api/videolar` | Yeni tamir videosunu doğrular ve `data/db.json` dosyasına kaydeder |
| `POST /api/gorunurluk` | Belirtilen videonun diğer ustalara açık olup olmayacağını (`acik`) günceller |
| `POST /api/sil` | Belirtilen videoyu `data/db.json` dosyasından kaldırır |
| `POST /api/izle` | İlgili videonun bellekteki inceleme sayacını bir artırır |
| `POST /api/talep` | Seçilen video/usta için yeni müşteri talebi oluşturur |
| `POST /api/talep-yanit` | Ustanın talebi kabul (`kabul: true`) veya ret (`kabul: false`) yanıtını işler ve kabul hâlinde aylık haktan düşer |
| `POST /api/gittim` | Müşterinin dükkâna gittiğine dair ziyaret onayını kaydeder |
| `POST /api/geldi` | Ustanın müşterinin geldiğine ve ödemenin alındığına dair onayını kaydeder |
| `POST /api/puan` | Çift taraflı doğrulanmış bir iş için tek seferlik 1–5 puan ve isteğe bağlı yorum kaydeder |
| `POST /api/abone` | Süresi veya hakkı dolmuş usta için seçilen aylık paketi demo olarak etkinleştirir |
| `POST /api/deneme-bitir` | Demo amaçlı olarak seçili ustanın ücretsiz deneme süresini sonlandırır |
| `POST /api/arac-kaydi` | Marka, model ve model yılı için NHTSA geri çağırma ve şikâyet kayıtlarını özetler (arayüzde gizlidir) |
| `POST /api/sifirla` | Bellekteki talepleri, yeni puanları ve sayaçları temizler; tüm ustaların deneme süresini sıfırlar |
| `GET /kapak/:id` | Usta listesindeki YouTube video kapağını sunucu üzerinden aktararak video kimliğini gizler |

---

## Güvenlik, Gizlilik ve Prototip Notları

- **Kimlik Doğrulama Bulunmamaktadır:** Uygulama demo amacıyla tasarlanmıştır; kullanıcı oturumu veya yetkilendirme katmanı içermez. Sağdaki ekrandan istenen usta hesabı doğrudan seçilebilir. Üretim ortamına geçilmeden önce kimlik doğrulama, yetkilendirme ve kalıcı veritabanı eklenmelidir.
- **Veri Saklama Politikası:** Talepler (ad, telefon, şikâyet), yeni verilen puanlar ve etkileşim sayaçları yalnızca sunucu belleğinde tutulur; sunucu kapatıldığında silinir. Eşleştirme amacıyla yapay zekâ servisine yalnızca şikâyet metni gönderilir; ad ve telefon bilgileri paylaşılmaz. Video kayıtları atomik yazma yöntemiyle `data/db.json`, abonelik süreleri ise `data/abonelikler.json` dosyasında saklanır.
- **Güvenlik Önlemleri:**
  - İstemci tarafında tüm dış kaynaklı metinler DOM'a metin düğümü (`textContent`) olarak eklenir (XSS koruması); `innerHTML` yalnızca sabit SVG çizimleri için kullanılır.
  - Sunucu yanıtlarında `X-Content-Type-Options: nosniff` ve `Referrer-Policy: strict-origin-when-cross-origin` başlıkları gönderilir; API isteklerinde `application/json` içerik türü ve 64 KB gövde sınırı uygulanır.
  - Yapay zekâ çağrıları, sistemin geçici dizininde oluşturulan boş bir klasörde `--sandbox --mode plan --disable-slash-commands` bayraklarıyla yalıtılmış olarak çalıştırılır.
  - Usta talebi kabul edene kadar YouTube video kimliği ve kanal adı müşteriye gönderilmez; video kapakları sunucu üzerinden vekil (proxy) olarak sunulur.
- **Örnek Veriler:** `data/db.json` dosyasındaki usta profilleri, fiyat aralıkları, başlangıç sayaçları ve ilk yorumlar temsilidir. Örnek videolarda yer alan YouTube kanalları platform üyesi değildir ve içeriklerin bir kısmı doğrudan tamir kaydı yerine bilgilendirme videosudur.
- **Yapay Zekâ Sınırları:** Sistem videoları izlemez ve araç seslerini dinlemez; çıkarımlarını yalnızca video başlığı, kanal adı ve ustanın metin anlatımı üzerinden gerçekleştirir.

---

## Açık Veri Kaynakları

- **[OBDex](https://github.com/foerbsnavi/OBDex) (CC0):** [Kaynak JSON](https://foerbsnavi.github.io/OBDex/generic.min.json) dosyasından alınan 9.533 genel OBD-II arıza kodunun İngilizce başlığı, varsa ilk iki belirtisi ve ilk iki olası nedeni `data/obdex.json` dosyasında yerel olarak saklanır. Sık kullanılan 8 kodun (`P0480`, `P0481`, `P0217`, `P0562`, `P0300`, `P0420`, `P0171`, `P0128`) başlıkları Türkçeleştirilmiştir. Müşteri ve usta aramalarında metindeki ilk 3 benzersiz kod eşleştirme bağlamına eklenir (örneğin `P0480` ile test edilebilir).
- **[NHTSA](https://www.nhtsa.gov/nhtsa-datasets-and-apis):** ABD pazarına ait geri çağırma ve sürücü şikâyeti kayıtları için isteğe bağlı sorgu entegrasyonudur. Güncel sürümde arayüzde gizlidir ve yalnızca `POST /api/arac-kaydi` uç noktası üzerinden erişilebilir. Geri çağırma ve şikâyet servisleri birbirinden bağımsız çalışır; özet sonuçlar 1 saat boyunca (en fazla 80 kayıt) bellekte önbelleklenir. Ham şikâyet metinleri ve şasi numaraları (VIN) istemciye aktarılmaz; bu kayıtlar teşhis veya sıralama amacıyla kullanılmaz.
