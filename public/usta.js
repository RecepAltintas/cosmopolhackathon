const U = { id: null, sekme: 'talepler', veri: null, ara: '' };
const SEKME = { talepler: 'Talepler', videolar: 'Videolarım', cozum: 'Çözüm ara', profil: 'Profil' };
const uEkran = (...el) => bas('#usta', el);

async function ustaSec(id, sekme = U.sekme) {
  U.id = id; U.sekme = sekme;
  $('#ustaSec').value = id;
  U.veri = await api('usta?id=' + encodeURIComponent(id));
  uCiz();
}
// Sayılar değişince yenile; yazı yazılan ekranlara dokunma.
async function uYenile() {
  U.veri = await api('usta?id=' + encodeURIComponent(U.id));
  if (U.sekme === 'profil') uCiz(); else uMenu();
}
function uMenu() {
  const yeni = U.veri.talepler.filter((t) => t.durum === 'bekliyor').length;
  $('#ustaMenu').replaceChildren(...Object.entries(SEKME).map(([k, ad]) =>
    h('button', { 'aria-current': k === U.sekme && 'page', onclick: dene(() => ustaSec(U.id, k)) }, ikon(k), ad, k === 'talepler' && yeni > 0 && h('span.sayi', {}, yeni))));
}
function uCiz() { uMenu(); ({ talepler: uTalepler, videolar: uVideolar, cozum: uCozum, profil: uProfil })[U.sekme](); }

function uTalepler() {
  const t = U.veri.talepler;
  uEkran(
    h('h1', {}, t.some((x) => x.durum === 'bekliyor') ? 'Yeni müşterin var' : 'Müşteri talepleri'),
    paketOzeti(),
    !t.length && h('div.bos', {}, araba(), h('p', {}, 'Henüz talep yok. Videona benzer bir arıza yazan müşteri seni seçince burada görürsün.')),
    t.map((x) => h('article.talep', {},
      h('div.bas', {}, h('div.yigin', {}, h('h2', {}, x.ozet), h('p.soluk', {}, `“${x.sikayet}”`)), bolgeAraba(x.bolge)),
      x.benzer && h('p', {}, h('span.soluk', {}, 'Seni bulduran işin: '), x.benzer),
      x.durum === 'bekliyor' && (U.veri.abonelik.uygun
        ? h('button.dugme', { onclick: dene(() => uYanit(x, true)) }, 'İşi kabul et')
        : h('button.dugme', { onclick: paketSec }, 'Kabul etmek için paket seç')),
      x.durum === 'bekliyor' && h('button.duz', { onclick: dene(() => uYanit(x, false)) }, 'Bu işi almıyorum'),
      x.durum === 'kabul' && h('div.acildi', {}, h('strong', {}, x.ad), h('p.tel', {}, x.telefon)),
      x.durum === 'kabul' && uZiyaret(x),
      x.durum === 'red' && h('p.soluk', {}, 'Bu işi almadın, ücret ödemedin.'))),
  );
}
async function uYanit(t, kabul) {
  await api('talep-yanit', { id: t.id, ustaId: U.id, kabul });
  await ustaSec(U.id, 'talepler');
  // Müşteri başka bir şey yapıyorsa ekranını elinden alma.
  if (M.ekran === 'ana') await mAna();
  bildir(kabul ? 'Müşterinin telefonu açıldı.' : 'Talep reddedildi.');
}
function paketOzeti() {
  const a = U.veri.abonelik;
  const tarih = new Date(a.son).toLocaleDateString('tr-TR', { dateStyle: 'long' });
  return h('button.paketOzet', { onclick: paketSec },
    h('strong', {}, !a.aktif ? (a.deneme ? 'Ücretsiz Premium sona erdi' : 'Aboneliğin sona erdi') :
      !a.uygun ? 'Aylık iş hakkın doldu' : a.deneme ? 'İlk 3 ay ücretsiz Premium' : a.ad),
    h('span', {}, a.uygun ? (a.limit ? (a.limit - a.kullanilan) + ' iş hakkı' : 'Sınırsız iş') + ' · ' + tarih + ' tarihine kadar' : 'Yeni iş almak için paket seç'),
    h('b', {}, 'Paketleri gör →'));
}

function paketSec() {
  const a = U.veri.abonelik;
  const id = U.id;
  uEkran(geri('Geri', uCiz), h('h1', {}, 'Usta paketleri'),
    h('p.soluk', {}, a.uygun ? 'Mevcut süren veya iş hakkın bitince paket seçebilirsin.' :
      'Yeni iş almak ve aramalarda görünmek için bir paket seç. Mevcut işlerine erişebilirsin.'),
    U.veri.paketler.map(p => h('article.talep', {},
      h('h2', {}, p.ad),
      h('strong.fiyat', {}, tl(p.fiyat) + ' / ay'),
      h('p', {}, p.limit ? 'Ayda ' + p.limit + ' iş kabulü' : 'Sınırsız iş kabulü'),
      a.uygun ? a.paket === p.id && h('strong.acildi', {}, a.deneme ? 'Ücretsiz denemedesin' : 'Mevcut paketin') :
        h('button.dugme', { onclick: () => {
          uEkran(geri('Paketler', paketSec), h('h1', {}, p.ad),
            h('div.makbuz', {}, h('b', {}, tl(p.fiyat)), h('span', {}, '1 aylık abonelik')),
            h('p', {}, 'Demo satın alma. Gerçek ödeme alınmaz. Otomatik yenileme yok.'),
            h('button.dugme', { onclick: dene(async () => {
              await api('abone', { ustaId: id, paket: p.id });
              await ustaSec(id, 'talepler');
              bildir(p.ad + ' aboneliğin başladı.');
            }) }, 'Satın al (demo)'));
        } }, p.ad + ' seç'))),
    a.deneme && a.aktif && h('button.duz', { onclick: dene(async () => {
      await api('deneme-bitir', { ustaId: id });
      await ustaSec(id, 'talepler');
      paketSec();
    }) }, 'Demo · 3 ay sonrasını göster'));
}

async function uIslem(t) {
  await api('geldi', { id: t.id, ustaId: U.id });
  await ustaSec(U.id);
  if (M.ekran === 'ana') await mAna();
  if (M.ekran === 'iletisim' && M.talepId === t.id) {
    mIletisim((await api('taleplerim')).find(x => x.id === t.id));
  }
}

function uZiyaret(t) {
  if (t.dogrulandi) return h('p.acildi', {}, 'Ziyaret doğrulandı. ', t.yorum ? h('strong', {}, `Müşterin ${t.yorum.puan} / 5 verdi.`) : 'Müşterinin puanı bekleniyor.');
  if (t.geldi) return h('p.soluk', {}, 'Müşteri onayı bekleniyor.');
  return h('div.yigin', {},
    t.gittim && h('p', {}, 'Müşteri ziyaretini onayladı.'),
    h('button.dugme', { onclick: dene(() => uIslem(t)) }, 'Müşteri geldi, ödemeyi aldım'));
}

function uVideolar() {
  const v = U.veri.videolar;
  uEkran(
    h('h1', {}, 'Videolarım'),
    h('button.dugme', { onclick: uEkle }, ikon('arti'), 'Video ekle'),
    !v.length && h('div.bos', {}, araba(), h('p', {}, 'Tamirini anlatan bir video ekle, aynı derdi yaşayan müşteri seni bulsun.')),
    h('div.izgara', {}, v.map((x) => h('article.karo', {},
      x.youtubeId ? h('img', { src: '/kapak/' + x.id, alt: '' }) : bolgeAraba(x.bolge),
      h('div.alt', {}, h('strong', {}, x.neden || x.baslik), `${x.izlenme} inceleme, ${x.musteri} müşteri`),
      h('button.gorunur' + (x.acik ? '.acik' : ''), {
        'aria-label': x.acik ? 'Diğer ustalara açık. Kapatmak için dokun' : 'Sadece kabul ettiğin müşteriye açık. Ustalara açmak için dokun',
        onclick: dene(async () => {
          await api('gorunurluk', { id: x.id, ustaId: U.id, acik: !x.acik });
          await ustaSec(U.id);
          bildir(x.acik ? 'Artık sadece kabul ettiğin müşteri görür.' : 'Artık diğer ustalar da görür.');
        }),
      }, ikon(x.acik ? 'profil' : 'kilit'), x.acik ? 'Açık' : 'Kapalı'),
      x.youtubeId && h('button.sil', { 'aria-label': 'Videoyu sil', onclick: dene(async () => {
        if (!confirm('Bu video listenden silinsin mi?')) return;
        await api('sil', { id: x.id });
        await ustaSec(U.id);
      }) }, ikon('sil'))))),
    v.length > 0 && h('p.soluk', {}, 'Kapalı videoyu sadece işini kabul ettiğin müşteri görür. Değiştirmek için üstüne dokun.'),
    v.length > 0 && h('p.soluk', {}, 'Başlangıç sayıları örnek veridir.'),
  );
}

function uEkle() {
  const url = h('input', { type: 'url', required: true, placeholder: 'https://youtube.com/shorts/…' });
  const anlatim = h('textarea', { maxlength: 12000, 'aria-label': 'Müşteri ne diyerek geldi, sen ne yaptın?', placeholder: 'Clio, virajda ses yapıyor dedi. Aks kafası gitmiş, değiştirdim.' });
  uEkran(geri('Videolarım', uVideolar), h('h1', {}, 'Videonu ekle, müşterin seni bulsun'),
    h('form', { onsubmit: dene(async (e) => {
      e.preventDefault();
      const b = e.submitter, yazi = b.textContent;
      b.disabled = true; b.textContent = 'Kart hazırlanıyor…';
      try { uKart(await api('analiz', { url: url.value, anlatim: anlatim.value })); }
      finally { b.disabled = false; b.textContent = yazi; }
    }) },
    alan('YouTube linki', url),
    h('p.soluk', {}, 'YouTube’da da gizli kalsın istiyorsan videoyu “Liste dışı” yükle.'),
    h('div.alan', {}, 'Müşteri ne diyerek geldi, sen ne yaptın?', sesli(anlatim)),
    h('p.soluk', {}, 'Bir iki cümle yeter. Videonun transkriptini de yapıştırabilirsin.'),
    h('button.dugme', {}, 'Kartı hazırla')));
}

function uKart(k) {
  const g = {
    arac: h('input', { value: k.arac }), belirti: h('textarea', { value: k.belirti, required: true }),
    neden: h('input', { value: k.neden }), cozum: h('textarea', { value: k.cozum }),
    fiyatMin: h('input', { type: 'number', min: 0 }), fiyatMax: h('input', { type: 'number', min: 0 }),
  };
  const secenek = (deger, ad, alt, secili) => h('label.secenek', {}, h('input', { type: 'radio', name: 'gorunur', value: deger, checked: secili }), h('span', {}, h('strong', {}, ad), h('span.soluk', {}, alt)));
  uEkran(
    geri('Baştan ekle', uEkle),
    h('h1', {}, 'Kartını kontrol et'),
    h('p', {}, k.kaynak === 'ai' ? 'Yapay zekâ doldurdu. Yanlış varsa düzelt.' : 'Yapay zekâya ulaşılamadı, alanları sen doldur.'),
    h('form', { onsubmit: dene(async (e) => {
      e.preventDefault();
      const b = e.submitter;
      b.disabled = true;
      try {
        await api('videolar', { youtubeId: k.youtubeId, ustaId: U.id, bolge: k.bolge, acik: e.target.elements.gorunur.value === 'ustalar', ...Object.fromEntries(Object.entries(g).map(([a, el]) => [a, el.value])) });
        await ustaSec(U.id, 'videolar');
        bildir('Videon yayında.');
      } finally { b.disabled = false; }
    }) },
    alan('Müşteri ne fark eder?', g.belirti), alan('Araç', g.arac), alan('Sorun neymiş?', g.neden), alan('Ne yaptın?', g.cozum),
    h('div.ikili', {}, alan('En az (TL)', g.fiyatMin), alan('En çok (TL)', g.fiyatMax)),
    h('fieldset', {}, h('legend', {}, 'Bu videoyu kim görsün?'),
      secenek('musteri', 'Sadece kabul ettiğim müşteri', 'UstaGöster’de başka kimse göremez.', true),
      secenek('ustalar', 'Diğer ustalar da', 'Çözüm arayan ustalar da izleyebilir.', false)),
    h('button.dugme', {}, 'Yayınla')),
  );
}

function uCozum() {
  const kutu = h('textarea', { required: true, maxlength: 1000, 'aria-label': 'Arıza', placeholder: 'Egea, kasiste arkadan vuruyor, amortisör sağlam', value: U.ara });
  const sonuc = h('div.yigin', { 'aria-live': 'polite' });
  uEkran(
    h('h1', {}, 'Takıldığın arızayı sor'),
    h('p.soluk', {}, 'Belirtiyi veya OBD-II kodunu yaz. Örneğin P0480.'),
    h('form', { onsubmit: dene(async (e) => {
      e.preventDefault();
      const b = e.submitter;
      U.ara = kutu.value.trim();
      b.disabled = true; b.textContent = 'Aranıyor…';
      sonuc.replaceChildren();
      try {
        const s = await api('esles', { sikayet: U.ara, mod: 'usta' });
        sonuc.replaceChildren(...[
          !s.sonuclar.length && h('p.kutu', {}, 'Ustalara açık videolarda benzeri yok. Aracı ve ne zaman olduğunu ekleyip tekrar dene.'),
          s.kaynak === 'yedek' && h('p.kutu', {}, 'Yapay zekâya ulaşılamadı, sonuçlar kelime benzerliğine göre.'),
          ...obdKartlari(s.obd),
          nedenListesi(s.nedenler),
          ...s.sonuclar.map(cozumKarti)].filter(Boolean));
      } finally { b.disabled = false; b.textContent = 'Çözüm ara'; }
    }) }, sesli(kutu), h('button.dugme', {}, 'Çözüm ara')),
    sonuc, // aracFormu(), NHTSA kutusu gizli
  );
}
function cozumKarti(v) {
  const yer = h('div.yigin');
  const ac = h('button.dugme', { onclick: () => {
    ac.remove();
    yer.append(...oynatici(v));
    api('izle', { id: v.id }).catch(() => {});
  } }, 'Videoyu aç');
  return h('article.talep', {},
    h('div.bas', {}, h('div.yigin', {}, h('h2', {}, v.neden || v.baslik), h('p.soluk', {}, [v.arac, v.belirti].filter(Boolean).join(': '))), bolgeAraba(v.bolge)),
    v.cozum && h('p', {}, v.cozum), h('p.soluk', {}, `${v.usta}, ${v.semt}`), v.youtubeId && ac, yer);
}

function uProfil() {
  const { usta: u, videolar } = U.veri;
  const topla = (a) => videolar.reduce((t, v) => t + v[a], 0);
  uEkran(
    kimlik(u.dukkan, `${u.ad}, ${u.yil} yıllık usta`),
    h('div.olcum', {}, h('div', {}, h('b', {}, topla('izlenme')), 'video incelemesi'), h('div', {}, h('b', {}, topla('musteri')), 'gelen müşteri')),
    paketOzeti(),
    h('p.kutu', {}, U.veri.dogrulanan + ' doğrulanmış iş · Aynı uyumdaki sonuçlarda daha çok doğrulanmış iş seni öne çıkarır.'),
    h('p.soluk', {}, 'Başlangıç sayıları ve yorumlar örnek veridir.'),
    h('div.kutu', {}, h('h3', {}, u.uzmanlik), h('p', {}, `${u.adres}, ${u.semt}`), h('p', {}, u.telefon), h('p.kilit.soluk', {}, ikon('kilit'), 'Sen kabul edince müşteriye açılır')),
    puan(u.yorumlar),
    yorumlar(u.yorumlar),
  );
}

/* ---------- Başlangıç ---------- */
dene(async () => {
  const ustalar = await api('ustalar');
  $('#ustaSec').append(...ustalar.map((u) => h('option', { value: u.id }, `${u.ad} (${u.semt})`)));
  $('#ustaSec').onchange = dene((e) => ustaSec(e.target.value));
  $('#sifirla').onclick = dene(async () => {
    await api('sifirla', {});
    Object.assign(M, bosM());
    U.ara = '';
    await ustaSec(ustalar[0].id, 'talepler');
    await mAna();
    bildir('Talepler ve sayaçlar sıfırlandı. Eklenen videolar duruyor.');
  });
  await ustaSec(ustalar[0].id, 'talepler');
  await mAna();
})();
