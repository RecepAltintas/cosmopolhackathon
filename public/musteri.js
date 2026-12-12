const bosM = () => ({ metin: '', yer: [], ariza: [], zaman: [], sikayet: '', soru: '', cevap: '', sonuc: null, kisi: { ad: '', telefon: '' } });
const M = bosM();
const mEkran = (...el) => bas('#musteri', el);
const YER = { 'on-sol': 'Ön sol', 'on-sag': 'Ön sağ', direksiyon: 'Direksiyon', motor: 'Motor', 'arka-sol': 'Arka sol', 'arka-sag': 'Arka sağ' };
const ARIZA = ['Tık tık ses', 'Vuruntu', 'Cızırtı', 'Uğultu', 'Titreme', 'Bir yana çekme', 'Hararet', 'Marş basmıyor'];
const ZAMAN = ['Virajda', 'Kasiste', 'Frende', 'Hızlanınca', 'Soğukken'];
const DURUM = { bekliyor: 'Ustanın cevabı bekleniyor', kabul: 'Usta işi aldı', red: 'Usta bu işi alamadı' };
const tamSikayet = () => [M.sikayet, M.cevap].filter(Boolean).join('. ');

const talepAdimi = t => t?.gittim && t.geldi ? 5 :
  ({ kabul: 4, bekliyor: 3 }[t?.durum] ?? 0);

async function mAna() {
  const talepler = await api('taleplerim');
  M.ekran = 'ana';
  adim(talepAdimi(talepler[0]));
  const kutu = h('textarea', { placeholder: 'Eklemek istediğin var mı? Araba modeli, ne zamandır sürüyor…', 'aria-label': 'Şikâyetin', maxlength: 900, value: M.metin, oninput: () => { M.metin = kutu.value; } });
  const yerler = h('div.yerler', { role: 'group', 'aria-label': 'Sorun nerede?' });
  const ciz = () => yerler.replaceChildren(araba(M.yer), ...Object.entries(YER).map(([k, ad]) =>
    h('button.yer.' + k, { type: 'button', 'aria-pressed': String(M.yer.includes(k)), onclick: () => { M.yer = M.yer.includes(k) ? M.yer.filter((x) => x !== k) : [...M.yer, k]; ciz(); yerler.querySelector('.' + k).focus(); } }, ad)));
  ciz();
  const secim = (alanAdi, liste, enFazla) => h('div.cipler', {}, liste.map((ad) => h('button.cip', {
    type: 'button', 'aria-pressed': String(M[alanAdi].includes(ad)),
    onclick: (e) => {
      const secili = M[alanAdi].includes(ad);
      if (!secili && M[alanAdi].length >= enFazla) return bildir(`En fazla ${enFazla} seçebilirsin. Birini kaldırıp tekrar dene.`);
      M[alanAdi] = secili ? M[alanAdi].filter((x) => x !== ad) : [...M[alanAdi], ad];
      e.currentTarget.setAttribute('aria-pressed', String(!secili));
    },
  }, ad)));
  mEkran(
    h('h1', {}, 'Sorun nerede?'),
    talepler.map((t) => h('div.kutu.yigin', {},
      h('div', {}, h('h3', {}, t.gittim && t.geldi ? 'Ziyaret doğrulandı' : DURUM[t.durum]), h('p.soluk', {}, t.ozet)),
      t.durum === 'kabul' && h('button.dugme', { onclick: () => mIletisim(t) }, 'Ustayı gör'))),
    h('form', { onsubmit: (e) => {
      e.preventDefault();
      M.metin = kutu.value.trim();
      if (!M.metin && !M.ariza.length) return bildir('Bir arıza seç ya da yazarak anlat.');
      M.sikayet = (M.yer.length ? M.yer.map((k) => YER[k]).join(', ') + ': ' : '')
        + [M.ariza.join(' ve ') + (M.ariza.length && M.zaman.length ? ` (${M.zaman.join(', ').toLocaleLowerCase('tr')})` : M.zaman.join(', ')), M.metin].filter(Boolean).join('. ');
      M.soru = M.cevap = '';
      mAra();
    } },
    yerler,
    h('div.yigin', {}, h('h3', {}, 'Ne oluyor? ', h('span.soluk', {}, 'En fazla 3')), secim('ariza', ARIZA, 3)),
    h('div.yigin', {}, h('h3', {}, 'Ne zaman?'), secim('zaman', ZAMAN, 3)),
    h('p.soluk', {}, 'OBD-II kodun varsa açıklamaya ekle. Örneğin P0480.'),
    sesli(kutu),
    h('div.altta', {}, h('button.dugme', {}, 'Ustamı bul'))),
    // aracFormu(), NHTSA kutusu gizli: ABD verisi, eşleştirmede kullanılmıyor.
  );
}

async function mAra() {
  M.ekran = 'ara';
  adim(1);
  mEkran(
    h('p.soz', {}, M.cevap || M.sikayet),
    h('div.tarama', {}, araba(M.yer.length ? M.yer : ['motor', 'on-sag', 'arka-sol'])),
    h('h2', { role: 'status' }, 'Olası nedenler ve bu derdi bilen ustalar aranıyor'),
  );
  try {
    M.sonuc = await api('esles', { sikayet: M.sikayet, soru: M.soru, cevap: M.cevap });
    mSonuc();
  } catch (e) { bildir(e.message); dene(mAna)(); }
}

function mSonuc() {
  M.ekran = 'sonuc';
  adim(2);
  const s = M.sonuc;
  const cevap = h('input', { required: true, maxlength: 400, 'aria-label': 'Cevabın', placeholder: 'Cevabın' });
  mEkran(
    geri('Şikâyeti değiştir', dene(mAna)),
    h('p.soz', {}, tamSikayet()),
    s.soru && h('form.kutu.sorucu', { onsubmit: (e) => { e.preventDefault(); M.soru = s.soru; M.cevap = cevap.value.trim(); mAra(); } },
      h('div', {}, h('strong', {}, s.soru), h('div.cevap', {}, cevap, h('button', { 'aria-label': 'Cevabı gönder' }, ikon('ileri'))))),
    s.uyari && h('p.kutu.uyari', {}, ikon('uyari'), h('span', {}, s.uyari)),
    s.kaynak === 'yedek' && h('p.kutu', {}, 'Yapay zekâya ulaşılamadı, sonuçlar kelime benzerliğine göre.'),
    obdKartlari(s.obd),
    nedenListesi(s.nedenler),
    h('h2', {}, s.sonuclar.length ? 'Bu derdi bilen ustalar' : 'Benzer bir tamir bulamadık'),
    !s.sonuclar.length && h('p', {}, 'Sesin nereden ve ne zaman geldiğini ekleyip tekrar dene.'),
    s.sonuclar.map((v, i) => h('button.eslesen' + (i ? '' : '.ilk'), { onclick: () => mDetay(v) },
      h('span.resim', {}, bolgeAraba(v.bolge)),
      h('span.ic', {}, h('h3', {}, v.belirti),
        v.eslesme && h('span.eslesme', {}, h('strong', {}, 'Neden bu usta? '), v.eslesme),
        h('span.fiyat', {}, fiyat(v)),
        v.dogrulanan > 0 && h('span.soluk', {}, v.dogrulanan + ' doğrulanmış iş'),
        h('span.satir', {}, puan(v.yorumlar), h('span.puan', {}, v.semt))))),
    s.sonuclar.length > 0 && h('p.soluk', {}, 'Benzer belirtili tamirler, teşhis değil. Arızayı usta arabayı görünce söyler.'),
  );
}

function mDetay(v) {
  M.ekran = 'detay';
  adim(2);
  api('izle', { id: v.id }).then(uYenile).catch(() => {});
  const ad = h('input', { required: true, maxlength: 60, autocomplete: 'off', value: M.kisi.ad });
  const tel = h('input', { required: true, type: 'tel', maxlength: 20, autocomplete: 'off', value: M.kisi.telefon });
  mEkran(
    geri('Diğer ustalar', mSonuc),
    kimlik(`Bir usta, ${v.semt}`, `${v.yil} yıllık. ${v.uzmanlik}`),
    h('div.kutu', {}, h('h3', {}, 'Videosunda anlattığı arıza'),
      h('div.hikaye', {},
        h('dl', {}, [['Araç', v.arac], ['Sorun', v.neden], ['Çözüm', v.cozum]].filter((x) => x[1]).flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])),
        bolgeAraba(v.bolge)),
      v.eslesme && h('p.eslesme', {}, h('strong', {}, 'Neden bu usta? '), v.eslesme),
      v.video && h('p.kilit', {}, ikon('kilit'), 'Videosu, usta kabul edince açılır')),
    h('div.satir', {}, h('div', {}, h('p.soluk', {}, 'Benzer işin fiyatı'), h('p.fiyat', {}, fiyat(v))), puan(v.yorumlar)),
    h('form', { onsubmit: dene(async (e) => {
      e.preventDefault();
      M.kisi = { ad: ad.value.trim(), telefon: tel.value.trim() };
      const b = e.submitter;
      b.disabled = true;
      try {
        const t = await api('talep', { videoId: v.id, sikayet: tamSikayet(), ozet: M.sonuc.ozet, ...M.kisi });
        M.metin = ''; M.yer = []; M.ariza = []; M.zaman = [];
        await ustaSec(t.ustaId, 'talepler');
        await mAna();
        bildir('Talebin ustaya gitti.');
      } finally { b.disabled = false; }
    }) },
    h('h2', {}, 'Bu ustaya sor'), alan('Adın', ad), alan('Telefonun', tel),
    h('button.dugme', {}, 'Talep gönder'),
    h('p.soluk', {}, 'Usta kabul edince birbirinizin adını ve telefonunu görürsünüz.')),
    yorumlar(v.yorumlar),
  );
}

const OVGU = ['Arızayı iyi anlattı', 'Fiyat söylediği gibiydi', 'Zamanında teslim etti', 'Sorun çözüldü'];
function puanFormu(t) {
  if (t.yorum) return h('div.kutu', {}, h('h3', {}, 'Puanın: ' + t.yorum.puan + ' / 5'), t.yorum.metin && h('p', {}, t.yorum.metin));
  let puan = 0;
  const ovgu = new Set();
  const yazi = h('textarea', { maxlength: 180, 'aria-label': 'Yorumun', placeholder: 'Eklemek istediğin var mı?' });
  const yildizlar = [1, 2, 3, 4, 5].map((n) => h('button.yildiz', { type: 'button', 'aria-label': n + ' yıldız', 'aria-pressed': 'false', onclick: () => {
    puan = n;
    yildizlar.forEach((y, i) => { y.setAttribute('aria-pressed', String(i + 1 === n)); y.classList.toggle('dolu', i < n); });
  } }, '★'));
  return h('form.kutu', { onsubmit: dene(async (e) => {
    e.preventDefault();
    if (!puan) return bildir('Önce yıldız seç.');
    const b = e.submitter;
    b.disabled = true;
    try {
      const yeni = await api('puan', { id: t.id, puan, metin: [[...ovgu].join(', '), yazi.value.trim()].filter(Boolean).join('. ') });
      mIletisim(yeni);
      if (U.sekme === 'talepler') await ustaSec(U.id); else await uYenile();
      bildir('Puanın kaydedildi.');
    } finally { b.disabled = false; }
  }) },
  h('h3', {}, 'Ustanı puanla'),
  h('div.yildizlar', { role: 'group', 'aria-label': 'Puan' }, yildizlar),
  h('div.cipler', {}, OVGU.map((o) => h('button.cip', { type: 'button', 'aria-pressed': 'false', onclick: (e) => {
    const secili = ovgu.delete(o) ? false : Boolean(ovgu.add(o));
    e.currentTarget.setAttribute('aria-pressed', String(secili));
  } }, o))),
  yazi, h('button.dugme', {}, 'Puanı gönder'));
}

function mIletisim(t) {
  M.ekran = 'iletisim';
  M.talepId = t.id;
  adim(talepAdimi(t));
  mEkran(
    geri('Taleplerim', dene(mAna)),
    kimlik(t.dukkan, t.ad),
    h('div.acildi', {}, h('p.tel', {}, t.telefon), h('p', {}, `${t.adres}, ${t.semt}`)),
    h('a.dugme', { href: 'https://wa.me/?text=' + encodeURIComponent(`Merhaba usta, UstaGöster'den yazıyorum. ${t.ozet}`), target: '_blank', rel: 'noopener' }, 'WhatsApp mesajını hazırla'),
    h('div.kutu.yigin', {},
      h('h3', {}, t.gittim && t.geldi ? 'Ziyaret doğrulandı' : 'Dükkâna gittin mi?'),
      t.gittim ? h('p.soluk', {}, t.geldi ? 'İkiniz de onayladınız.' : 'Onayın alındı. Ustanın onayı bekleniyor.') : [
        h('p.soluk', {}, t.geldi ? 'Usta ziyaretini onayladı. Sen de onaylayabilirsin.' : 'Dükkâna gittikten sonra onayla.'),
        h('button.dugme', { onclick: dene(async () => {
          mIletisim(await api('gittim', { id: t.id }));
          if (U.sekme === 'talepler') await ustaSec(U.id);
          else await uYenile();
        }) }, 'Ustaya gittim')]),
    t.gittim && t.geldi && puanFormu(t),
    t.video && [h('h2', {}, 'Benzer tamirin videosu'), ...oynatici(t.video), h('p', {}, t.video.cozum)],
  );
}
