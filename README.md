# UstaGöster

> Arabandaki sesi anlat, onu daha önce susturmuş ustayı bul.

**UstaGöster**, araç sahiplerinin duydukları ses veya yaşadıkları belirtiyi günlük dille anlatarak bu arızayı bilen ve videosunu eklemiş oto tamir ustalarıyla eşleşmesini sağlayan bir web uygulaması prototipidir.

Uygulama; **Müşteri** ve **Usta** deneyimini tek ekranda, yan yana iki telefon arayüzü ve sol tarafta canlı demo akış adımlarıyla sunar. Harici npm paketi içermez, doğrudan Node.js ile çalışır.

---

## Özellikler

### Müşteri Tarafı
- **Dokunarak arıza tarifi:** Araç şemasında bir veya birden fazla yer seçilir. En fazla 3 belirti (tık tık ses, uğultu, titreme…) ve 3 zaman (virajda, kasiste…) işaretlenir. Yazmak isteğe bağlıdır.
- **Sesle Anlatım (şu an kapalı):** `public/parcalar.js` içindeki `MIKROFON` değeri `true` yapılırsa, tarayıcı destekliyorsa (`Web Speech API`, `tr-TR`) mikrofondan konuşarak şikâyet yazdırılabilir.
- **Anlam odaklı eşleştirme:** Yapay zekâ kelime birebir tutmasa da belirtiyi anlamından yakalar (ör. *"tık tık"* ve *"takırtı"*). Eksik bilgi varsa tek soru sorar. Fren, direksiyon, hararet, yakıt kokusu veya duman gibi durumlarda güvenlik uyarısı gösterir. Yapay zekâya ulaşılamasa da belirgin tehlikelerde sabit bir uyarı çıkar.
- **Ne olabilir?:** Olası nedenler parçanın adı, sesin neden çıktığı ve ustanın bunu nasıl kontrol ettiğiyle açıklanır. Modelin genel bilgisidir, teşhis değildir.
- **Arıza kodu:** Şikâyete `P0480` gibi bir OBD-II kodu yazılırsa kodun anlamı eşleştirmeye katılır.
- **Çift Taraflı Gizlilik:** Usta talebi kabul edene kadar müşteriye ustanın adı, dükkânı, telefonu ve video bağlantısı gösterilmez. Müşteri yalnızca semt, deneyim, uzmanlık, puan/yorumlar, arıza özeti ve tahmini fiyat aralığını görür.
- **Onay sonrası iletişim:** Usta talebi kabul edince iletişim bilgileri, hazır WhatsApp mesajı ve benzer tamirin YouTube videosu açılır.
- **Doğrulanmış puanlama:** Ziyareti iki taraf da onaylayınca müşteri ustayı 1–5 yıldızla bir kez puanlar, hazır ifadelerden seçer ve yorum yazabilir. Yorum, müşterinin ilk adı ve "Doğrulanmış iş" etiketiyle görünür. Puan sıralamayı değiştirmez.

### Usta Tarafı
- **Talepler:** Gelen müşteri taleplerini belirti özeti ve eşleşen kendi işi üzerinden inceler. Kabul öncesinde müşterinin adı ve telefonu gizlidir. İş başına ücret alınmaz. Müşteri “Ustaya gittim”, usta da tahsilat sonrası “Müşteri geldi, ödemeyi aldım” ile onay verir. Sıra fark etmez. İki onayla birlikte iş bir kez sayılır. Aynı uyum seviyesinde daha fazla doğrulanmış işi olan usta önce gösterilir.
- **Videolarım:** Usta YouTube linkini yapıştırıp işi kısaca anlatır, yapay zekâ arıza kartını doldurur, usta düzeltip yayınlar. İnceleme ve müşteri sayıları da burada görünür.
- **Bu videoyu kim görsün?:** Varsayılan seçenek "Sadece kabul ettiğim müşteri"dir. Usta isterse videoyu diğer ustalara da açar, sonradan değiştirebilir. Bu ayar YouTube'daki görünürlüğü değiştirmez, orada gizli kalması için video "Liste dışı" yüklenmelidir.
- **Çözüm ara:** Usta takıldığı arızayı arar. Yalnızca diğer ustalara açılmış videolar sonuçlara girer.
- **Profil:** Dükkân bilgileri, uzmanlık, abonelik durumu, doğrulanmış iş sayısı, istatistikler ve müşteri yorumları.

### Demo Kontrol Paneli
- Sol kenar çubuğunda 5 adımlı canlı akış takibi bulunur.
- Sağdaki telefonda hangi ustanın görüntüleneceği anlık olarak değiştirilebilir.
- **Demoyu sıfırla** talepleri, yeni puanları ve sayaçları siler, bütün ustaların ücretsiz denemesini yeniden başlatır. Eklenen videolar ve görünürlük ayarları korunur.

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

### Testler

```bash
node --test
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
├── server.js         # HTTP sunucusu, API uç noktaları, gizlilik filtreleri ve YouTube oEmbed/kapak proxy'si
├── ai.js             # Antigravity CLI (agy) entegrasyonu, yapılandırılmış JSON şemaları ve yedek eşleştirme
├── kaynaklar.js      # OBDex arıza kodları ve NHTSA sorgusu
├── *.test.js         # Abonelik, puanlama ve veri kaynağı testleri
├── data/
│   ├── db.json        # Örnek ustalar, yorumlar ve tamir videoları
│   └── obdex.json     # OBD-II arıza kodları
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
| `POST /api/gorunurluk` | Ustanın kendi videosunu diğer ustalara açar veya kapatır (`acik`) |
| `POST /api/sil` | Belirtilen videoyu `data/db.json` dosyasından siler |
| `POST /api/izle` | İlgili videonun bellekteki inceleme sayacını artırır |
| `POST /api/talep` | Seçilen video/usta için yeni müşteri talebi oluşturur |
| `POST /api/talep-yanit` | Ustanın talebi kabul (`kabul`) veya red (`red`) etmesini işler |
| `POST /api/gittim` | Müşteri ziyaretini onaylar |
| `POST /api/geldi` | Usta müşterinin geldiğini ve tahsilatı onaylar |
| `POST /api/puan` | Doğrulanmış iş için 1–5 puan ve yorum kaydeder, iş başına bir kez |
| `POST /api/abone` | Seçilen aylık paketi demo olarak etkinleştirir |
| `POST /api/deneme-bitir` | Seçili ustanın denemesini sonlandırır |
| `POST /api/arac-kaydi` | Marka, model ve yıl için NHTSA kayıtlarını özetler (arayüzde gizli) |
| `POST /api/sifirla` | Talepleri, puanları, sayaçları ve deneme sürelerini sıfırlar |
| `GET /kapak/:id` | Ustanın video listesindeki YouTube kapağını sunucu üzerinden aktarır |

---

## Gizlilik, Güvenlik ve Demo Notları

- **Abonelik:** İlk 3 ay ücretsiz Premium. Sonrasında Başlangıç 299 TL (ayda 10 kabul), Profesyonel 599 TL (30 kabul), Premium 999 TL (sınırsız). Süre veya hak bitince yeni talep ve kabul kapanır. Ödeme simülasyondur; gerçek tahsilat ve otomatik yenileme yoktur. Süreler `data/abonelikler.json` içinde saklanır, bu dosya repoya girmez. Deneme sonunu görmek için: Paketleri gör → "3 ay sonrasını göster".
- **Kullanıcı girişi yoktur.** Sağdaki telefonda istenen usta hesabı seçilir. Gerçek kullanıcı verisiyle kullanılmadan önce giriş ve yetkilendirme eklenmelidir.
- **Bellekte tutulan bilgiler:** Talepler (ad, telefon, şikâyet), yeni puanlar ve sayaçlar diske yazılmaz, sunucu kapanınca silinir. Şikâyet metni eşleştirme için yapay zekâ servisine gönderilir; ad ve telefon alanları gönderilmez.
- **Kalıcı video kaydı:** Eklenen, silinen ve görünürlüğü değişen videolar `data/db.json` dosyasına yazılır.
- **Güvenlik Önlemleri:**
  - İstemci tarafında tüm dış veriler `textContent` ile DOM'a basılır (XSS koruması).
  - Yapay zekâ çağrıları boş bir geçici dizinde `--sandbox --mode plan --disable-slash-commands` bayraklarıyla çalıştırılır.
  - Usta kabul edene kadar video kimliği ve kanal adı müşteriye gönderilmez.
- **Örnek veriler:** Ustalar, fiyat aralıkları, ilk yorumlar ve başlangıç sayıları örnektir. Videolar YouTube'daki gerçek kanallara aittir, bu kanallar platform üyesi değildir. Bazıları tamir kaydı değil, bilgilendirme videosudur.
- **Yapay zekânın sınırı:** Videoyu izlemez ve aracın sesini dinlemez. Kartı videonun başlığı, kanal adı ve ustanın anlatımından çıkarır.

## Açık veri kaynakları

- [OBDex](https://github.com/foerbsnavi/OBDex) (CC0). [Kaynak JSON](https://foerbsnavi.github.io/OBDex/generic.min.json) dosyasından 9.533 genel kodun İngilizce başlığı, varsa ilk iki belirtisi ve ilk iki olası nedeni data/obdex.json içinde yerel tutulur. Bazı başlıklar Türkçeleştirildi. Müşteri ve usta aramalarında ilk üç farklı kod eşleştirme bağlamına eklenir. P0480 ile denenebilir.
- [NHTSA](https://www.nhtsa.gov/nhtsa-datasets-and-apis) ABD pazarı kayıtları için isteğe bağlı sorgu. Şu an arayüzde gizli, yalnızca API olarak duruyor. POST /api/arac-kaydi marka, model, yil metinlerini alır. İki servis bağımsız çalışır. Sonuç özetleri bir saat bellekte kalır. Şikâyetlerin ham metinleri ve şasi numaraları istemciye iletilmez. Kayıtlar teşhis ve sıralama için kullanılmaz.
