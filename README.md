# UstaGöster

> Arabandaki sesi anlat, onu daha önce susturmuş ustayı bul.

**UstaGöster**, araç sahiplerinin duydukları ses veya yaşadıkları belirtiyi günlük dille anlatarak aynı arızayı daha önce çözmüş ve videosunu paylaşmış oto tamir ustalarıyla eşleşmesini sağlayan bir web uygulaması prototipidir.

Uygulama; **Müşteri** ve **Usta** deneyimini tek ekranda, yan yana iki telefon arayüzü ve sol tarafta canlı demo akış adımlarıyla sunar. Harici npm paketi içermez, doğrudan Node.js ile çalışır.

---

## Özellikler

### Müşteri Tarafı
- **İnteraktif Arıza Tarifi:** Üstten görünümlü araç şeması üzerinden sorun bölgesini (`Ön sol`, `Ön sağ`, `Direksiyon`, `Motor`, `Arka sol`, `Arka sağ`) seçebilir, hızlı belirti etiketlerini kullanabilir veya metinle anlatabilir.
- **Sesle Anlatım:** Tarayıcı destekliyorsa (`Web Speech API`, `tr-TR`) mikrofondan konuşarak şikâyet yazdırılabilir.
- **Anlam Odaklı Eşleştirme:** Yapay zekâ, kelime birebir tutmasa bile belirtiyi anlamından yakalar (ör. *"tık tık"* ↔ *"takırtı"*). Eksik bilgi varsa sonucu netleştirmek için tek bir takip sorusu sorabilir; fren, direksiyon, hararet, yakıt kokusu veya duman gibi durumlarda güvenlik uyarısı gösterir.
- **Çift Taraflı Gizlilik:** Usta talebi kabul edene kadar müşteriye ustanın adı, dükkânı, telefonu ve video bağlantısı gösterilmez. Müşteri yalnızca semt, deneyim, uzmanlık, puan/yorumlar, arıza özeti ve tahmini fiyat aralığını görür.
- **Onay Sonrası İletişim:** Usta talebi kabul ettiğinde iletişim bilgileri, hazır WhatsApp mesajı bağlantısı ve benzer tamirin YouTube videosu açılır.

### Usta Tarafı
- **Talepler:** Gelen müşteri taleplerini belirti özeti ve eşleşen kendi işi üzerinden inceler. Kabul öncesinde müşterinin adı ve telefonu gizlidir. İş başına ücret alınmaz. Müşteri “Ustaya gittim”, usta da tahsilat sonrası “Müşteri geldi, ödemeyi aldım” ile onay verir. Sıra fark etmez. İki onayla birlikte iş bir kez sayılır. Aynı uyum seviyesinde daha fazla doğrulanmış işi olan usta önce gösterilir.
- **Videolarım:** Ekli tamir videolarını, inceleme/müşteri sayılarını takip eder ve video silebilir. Yeni bir YouTube / YouTube Shorts linki ve kısa bir anlatım (veya transkript) girerek yapay zekâ desteğiyle otomatik arıza kartı oluşturup yayınlayabilir.
- **Çözüm Ara:** Ustanın kendisi de takıldığı bir arızayı arayarak diğer ustaların benzer tamir kayıtlarını ve videolarını doğrudan inceleyebilir.
- **Profil:** Dükkân bilgileri, uzmanlık alanları, toplam video inceleme ve gelen müşteri istatistikleri ile müşteri yorumları yer alır.

### Demo Kontrol Paneli
- Sol kenar çubuğunda 5 adımlı canlı akış takibi bulunur.
- Sağdaki telefonda hangi ustanın görüntüleneceği anlık olarak değiştirilebilir.
- **Demoyu sıfırla** düğmesi bellekteki talepleri ve oturum sayaçlarını temizler (diske kaydedilen yeni videolar korunur).

---

## Gereksinimler

- **Node.js 20+** (yerleşik `fetch`, `AbortSignal.timeout`, `node:http` ve `node:crypto` kullanılır; harici bağımlılık yoktur).
- *(İsteğe bağlı)* **Antigravity CLI (`agy`)**: Yapay zekâ eşleştirmesi ve video kartı çıkarma özellikleri için oturumu açık `agy` CLI gerekir. `agy` bulunamaz veya yanıt vermezse uygulama otomatik olarak **yedek kelime/kök eşleştirmesine** geçer ve bunu arayüzde bildirir.

---

## Kurulum ve Çalıştırma

Herhangi bir paket kurulumu gerekmez:

```bash
node server.js
```

Sunucu başladığında tarayıcıdan şu adresi açın:

```text
http://localhost:4173
```

### Ortam Değişkenleri

İhtiyaca göre aşağıdaki ortam değişkenlerini tanımlayarak sunucuyu başlatabilirsiniz:

| Değişken | Varsayılan | Açıklama |
| --- | --- | --- |
| `PORT` | `4173` | HTTP sunucusunun dinleyeceği port |
| `HOST` | `127.0.0.1` | Sunucunun bağlanacağı host adresi |
| `AI_MODEL` | `claude-sonnet-5-5-low` | `agy` CLI çağrılarında kullanılacak model |
| `AGY_PATH` | `~/AppData/Local/agy/bin/agy.exe` | Antigravity CLI (`agy`) çalıştırılabilir dosya yolu |

Örnek (macOS / Linux üzerinde `PATH` içindeki `agy` ile çalıştırma):

```bash
AGY_PATH=agy PORT=4173 node server.js
```

---

## Proje Yapısı

```text
.
├── server.js          # HTTP sunucusu, API uç noktaları, gizlilik filtreleri ve YouTube oEmbed/kapak proxy'si
├── ai.js              # Antigravity CLI (agy) entegrasyonu, yapılandırılmış JSON şemaları ve yedek eşleştirme
├── data/
│   └── db.json        # Örnek ustalar, yorumlar ve tamir videoları veritabanı
└── public/
    ├── index.html     # Çift telefonlu ana demo kabuğu
    ├── style.css      # Arayüz stilleri
    ├── temel.js       # DOM yardımcıları, API istemcisi, bildirim ve fiyat biçimlendirme
    ├── parcalar.js    # Ortak bileşenler (SVG ikonlar, araç şeması, sesli giriş, YouTube oynatıcı)
    ├── musteri.js     # Müşteri telefonu ekranları ve talep akışı
    └── usta.js        # Usta telefonu sekmeleri (Talepler, Videolarım, Çözüm ara, Profil)
```

---

## API Uç Noktaları

| Metot ve Yol | Açıklama |
| --- | --- |
| `GET /api/ustalar` | Seçici için usta listesini (`id`, `ad`, `semt`) döndürür |
| `GET /api/usta?id=...` | Seçili ustanın profilini, videolarını, sayaçlarını ve taleplerini döndürür |
| `GET /api/taleplerim` | Müşterinin gönderdiği talepleri döndürür (kabul edilmeyenlerde usta kimliği gizlidir) |
| `POST /api/esles` | Müşteri şikâyetine veya usta aramasına göre en fazla 4 benzer tamir kaydı eşleştirir |
| `POST /api/analiz` | YouTube linkini oEmbed ile doğrular ve yapay zekâ ile taslak arıza kartı çıkarır |
| `POST /api/videolar` | Yeni tamir videosunu doğrular ve `data/db.json` dosyasına kaydeder |
| `POST /api/sil` | Belirtilen videoyu `data/db.json` dosyasından siler |
| `POST /api/izle` | İlgili videonun bellekteki inceleme sayacını artırır |
| `POST /api/talep` | Seçilen video/usta için yeni müşteri talebi oluşturur |
| `POST /api/talep-yanit` | Ustanın talebi kabul (`kabul`) veya red (`red`) etmesini işler |
| `POST /api/gittim` | Müşteri ziyaretini onaylar |
| `POST /api/geldi` | Usta tahsilatı onaylar |
| `POST /api/abone` | Seçilen aylık paketi demo olarak etkinleştirir |
| `POST /api/deneme-bitir` | Seçili ustanın denemesini sonlandırır |
| `POST /api/sifirla` | Bellekteki tüm talepleri ve oturum sayaçlarını sıfırlar |
| `GET /kapak/:id` | YouTube kapak görselini sunucu üzerinden aktarır (video kimliğini gizli tutmak için) |

---

## Gizlilik, Güvenlik ve Demo Notları

- **Abonelik** İlk 3 takvim ayı ücretsiz Premium. Ardından aylık Başlangıç 299 TL (10 kabul), Profesyonel 599 TL (30 kabul), Premium 999 TL (sınırsız). Süre veya hak bitince yeni talep ve kabul kapanır. Profilde Paketleri gör üzerinden deneme sonu simüle edilir. Gerçek tahsilat, otomatik yenileme ve hesap doğrulaması yoktur. Süreler ve haklar data/abonelikler.json içinde saklanır. Demoyu sıfırla tüm ustaların denemesini yeniden başlatır.
- **Bellekte Tutulan Talepler:** Müşteri talepleri (ad, telefon, şikâyet) ve oturum içi sayaçlar yalnızca RAM'de tutulur, diske yazılmaz; sunucu yeniden başlatıldığında silinir.
- **Kalıcı Video Kaydı:** Ustanın eklediği veya sildiği videolar `data/db.json` dosyasına geçici dosya üzerinden atomik olarak yazılır.
- **Güvenlik Önlemleri:**
  - İstemci tarafında tüm dış veriler `textContent` ile DOM'a basılır (XSS koruması).
  - Yapay zekâ çağrıları boş bir geçici dizinde `--sandbox --mode plan --disable-slash-commands` bayraklarıyla çalıştırılır.
  - Video kapak görselleri `/kapak/:id` üzerinden proxy'lenerek YouTube video kimliğinin kabul öncesi açığa çıkması engellenir.
- **Örnek Veriler:** `data/db.json` içindeki ustalar, müşteri yorumları ve başlangıç inceleme/müşteri sayıları demo amaçlı örnek verilerdir.

## Açık veri kaynakları

- [OBDex](https://github.com/foerbsnavi/OBDex) (CC0). [Kaynak JSON](https://foerbsnavi.github.io/OBDex/generic.min.json) dosyasından 9.533 genel kodun İngilizce başlığı, varsa ilk iki belirtisi ve ilk iki olası nedeni data/obdex.json içinde yerel tutulur. Bazı başlıklar Türkçeleştirildi. Müşteri ve usta aramalarında ilk üç farklı kod eşleştirme bağlamına eklenir. P0480 ile denenebilir.
- [NHTSA](https://www.nhtsa.gov/nhtsa-datasets-and-apis) ABD pazarı kayıtları için isteğe bağlı sorgu. Şu an arayüzde gizli, yalnızca API olarak duruyor. POST /api/arac-kaydi marka, model, yil metinlerini alır. İki servis bağımsız çalışır. Sonuç özetleri bir saat bellekte kalır. Şikâyetlerin ham metinleri ve şasi numaraları istemciye iletilmez. Kayıtlar teşhis ve sıralama için kullanılmaz.
