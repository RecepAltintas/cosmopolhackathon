// İki telefonun ortak parçaları. Yalnızca bu dosyadaki sabit çizimler HTML olarak basılır.
const cizim = (kod) => { const t = document.createElement('template'); t.innerHTML = kod; return t.content.firstElementChild; };
const IKON = {
  mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  geri: '<path d="m14 6-6 6 6 6"/>',
  ileri: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  kilit: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  uyari: '<path d="M12 4 2.8 20h18.4zM12 10v4.5M12 17.4v.1"/>',
  anahtar: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
  talepler: '<path d="M4 5h16v11H9l-5 4z"/>',
  videolar: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  cozum: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  sil: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
};
const ikon = (ad) => cizim(`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[ad]}</svg>`);

// Arabaya üstten bakış, ön taraf yukarıda.
const NOKTA = { 'on-sol': [22, 60], 'on-sag': [98, 60], 'arka-sol': [22, 172], 'arka-sag': [98, 172], motor: [60, 38], direksiyon: [44, 92] };
const BOLGE = { on: ['on-sol', 'on-sag'], arka: ['arka-sol', 'arka-sag'], motor: ['motor'], direksiyon: ['direksiyon'] };
function araba(secili = []) {
  const noktalar = Object.entries(NOKTA).map(([k, [x, y]]) =>
    `<g${secili.includes(k) ? ' class="secili"' : ''}><circle class="halka" cx="${x}" cy="${y}" r="13"/><circle class="nokta" cx="${x}" cy="${y}" r="8"/></g>`).join('');
  return cizim(`<svg class="araba" viewBox="0 0 120 232" aria-hidden="true">
    <g class="teker"><rect x="12" y="42" width="15" height="36" rx="5"/><rect x="93" y="42" width="15" height="36" rx="5"/><rect x="12" y="154" width="15" height="36" rx="5"/><rect x="93" y="154" width="15" height="36" rx="5"/></g>
    <path class="govde" d="M60 8c22 0 34 7 37 22 3 18 3 40 3 60v88c0 18-3 34-10 40-6 5-17 6-30 6s-24-1-30-6c-7-6-10-22-10-40V90c0-20 0-42 3-60C26 15 38 8 60 8z"/>
    <path class="cam" d="M29 82c8-9 18-12 31-12s23 3 31 12l-6 19c-7-4-15-5-25-5s-18 1-25 5zM35 178c7 3 15 4 25 4s18-1 25-4l5 19c-8 6-18 8-30 8s-22-2-30-8zM25 92l6 17v56l-6 15zM95 92l-6 17v56l6 15z"/>
    <path class="hat" d="M38 20c-3 14-4 28-4 42M82 20c3 14 4 28 4 42"/>
    <path class="far" d="M27 24c2-7 7-10 13-12l-3 9zM93 24c-2-7-7-10-13-12l3 9z"/>${noktalar}</svg>`);
}
const bolgeAraba = (b) => araba(BOLGE[b]);

const puan = (y) => y.length
  ? h('span.puan', {}, `★ ${(y.reduce((t, x) => t + x.puan, 0) / y.length).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} (${y.length} yorum)`)
  : h('span.soluk', {}, 'Henüz yorum yok');
const yorumlar = (liste) => liste.map((y) => h('div.yorum', {}, h('strong', {}, `${y.ad}, ${y.puan} / 5`), y.dogrulandi && h('span.onayli', {}, 'Doğrulanmış iş'), y.metin && h('p', {}, y.metin)));
const alan = (ad, el) => h('label.alan', {}, ad, el);
const geri = (m, f) => h('button.geri', { type: 'button', onclick: f }, ikon('geri'), m);
const kimlik = (baslik, alt) => h('div.kimlik', {}, h('div.avatar', {}, ikon('anahtar')), h('div', {}, h('h2', {}, baslik), h('p.soluk', {}, alt)));
const oynatici = (v) => v.youtubeId
  ? [h('iframe.video', { src: `https://www.youtube-nocookie.com/embed/${v.youtubeId}?rel=0&playsinline=1`, title: v.baslik, allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }),
    h('p.soluk', {}, `Örnek video, YouTube: ${v.kanal}`)]
  : [h('p.kutu.soluk', {}, 'Bu örnek kayda henüz video eklenmedi.')];
// Olası nedenler: ilki açık gelir, diğerleri dokununca açılır.
const nedenListesi = (liste = []) => liste.length > 0 && h('section.nedenler', {}, h('h2', {}, 'Ne olabilir?'),
  liste.map((n, i) => h('details', { open: i === 0 }, h('summary', {}, h('span', {}, h('strong', {}, n.parca), h('span.soluk', {}, n.belirti))),
    h('p', {}, n.aciklama), h('p', {}, h('strong', {}, 'Usta nasıl anlar? '), n.kontrol))),
  h('p.soluk', {}, 'Yapay zekânın genel bilgisidir, teşhis değildir.'));
const bas = (hedef, el) => { $(hedef).replaceChildren(...el.flat().filter(Boolean)); $(hedef).scrollTop = 0; };

// Metin kutusuna mikrofon ekler. Tarayıcı desteklemiyorsa kutuyu olduğu gibi döndürür.
const MIKROFON = false; // Şimdilik kapalı. Geri açmak için true yap.
function sesli(hedef) {
  if (!MIKROFON) return hedef;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return hedef;
  let sr = null;
  const b = h('button.mik', { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Sesle anlat' }, ikon('mik'));
  b.onclick = () => {
    if (sr) return sr.stop();
    const once = hedef.value.trim();
    sr = new SR();
    sr.lang = 'tr-TR'; sr.continuous = true; sr.interimResults = true;
    sr.onresult = (e) => {
      hedef.value = [once, [...e.results].map((r) => r[0].transcript).join('')].filter(Boolean).join(' ');
      hedef.dispatchEvent(new Event('input'));
    };
    sr.onerror = (e) => bildir(e.error === 'not-allowed' ? 'Mikrofon izni kapalı. Tarayıcıdan izin ver ya da yazarak anlat.' : 'Ses alınamadı, tekrar dene ya da yaz.');
    sr.onend = () => { sr = null; b.setAttribute('aria-pressed', 'false'); };
    sr.start();
    b.setAttribute('aria-pressed', 'true');
    bildir('Dinliyorum. Bitince mikrofona tekrar dokun.');
  };
  return h('div.sesli', {}, hedef, b);
}

// Jüri için soldaki akış
const ADIM = ['Müşteri şikâyetini anlatır', 'Benzer tamiri yapan ustalar çıkar', 'Müşteri birini seçip talep gönderir', 'Usta işi kabul eder', 'İki taraf ziyareti onaylar'];
const adim = (n) => $('#adimlar').replaceChildren(...ADIM.map((a, i) => h('li' + (i < n ? '.bitti' : ''), { 'aria-current': i === n && 'step' }, a)));

function obdKartlari(liste) {
  return liste.map(x => h('div.kutu.yigin', {},
    h('h3', {}, x.kod + ' · ' + (x.baslik || 'Genel kod listesinde bulunamadı')),
    x.baslik && h('details', {}, h('summary', {}, 'OBDex kaydı (İngilizce)'),
      x.belirtiler.length > 0 && h('p', {}, 'Olası belirtiler — ' + x.belirtiler.join(' · ')),
      x.nedenler.length > 0 && h('p', {}, 'Olası nedenler — ' + x.nedenler.join(' · ')),
      h('a', { href: 'https://github.com/foerbsnavi/OBDex', target: '_blank', rel: 'noopener' }, 'OBDex · CC0')),
    h('p.soluk', {}, 'Kod tek başına teşhis değildir.')));
}

function aracFormu() {
  const alan = (ad, ozellik = {}) => h('input', { required: true, maxlength: 45, placeholder: ad, 'aria-label': ad, ...ozellik });
  const marka = alan('Marka'), model = alan('Model'), yil = alan('Model yılı', { inputmode: 'numeric', maxlength: 4 });
  const sonuc = h('div.yigin', { 'aria-live': 'polite' });
  const buton = h('button.dugme', {}, 'ABD kayıtlarını sorgula');
  return h('details.kutu.kaynak', {}, h('summary', {}, 'Geri çağırma ve şikâyet kayıtları'),
    h('p.soluk', {}, 'Yalnızca marka, model ve yıl NHTSA’ya gönderilir. ABD kayıtları Türkiye’deki aracına uygulanmayabilir.'),
    h('form', { onsubmit: dene(async e => {
      e.preventDefault();
      const b = { marka: marka.value.trim(), model: model.value.trim(), yil: yil.value.trim() };
      buton.disabled = true;
      sonuc.replaceChildren('Kayıtlar aranıyor…');
      try {
        const { kampanyalar: k, sikayetler: s } = await api('arac-kaydi', b);
        sonuc.replaceChildren(
          h('strong', {}, [b.yil, b.marka, b.model].join(' ')),
          h('h3', {}, k ? k.length + ' geri çağırma kaydı' : 'Geri çağırma servisine ulaşılamadı'),
          ...(k || []).map(x => h('div', {},
            x.surme && h('strong', {}, 'Kampanyada sürmeme uyarısı var. '),
            x.disari && h('strong', {}, 'Kampanyada dışarı park uyarısı var. '),
            h('details', {}, h('summary', {}, x.no + ' · ' + x.parca), h('p', {}, x.ozet)))),
          h('h3', {}, s ? s.adet + ' sürücü şikâyeti' : 'Şikâyet servisine ulaşılamadı'),
          ...(s?.ilk || []).map(([ad, n]) => h('p', {}, ad + ' · ' + n)),
          h('p.soluk', {}, 'Şikâyetler doğrulanmış arıza sayısı değildir. Kayıt bulunmaması geri çağırma olmadığını göstermez. Şasi numaranla yetkili servisten teyit et.'),
          h('a', { href: 'https://www.nhtsa.gov/recalls', target: '_blank', rel: 'noopener' }, 'NHTSA · ABD'));
      } catch (err) { sonuc.replaceChildren(err.message); }
      finally { buton.disabled = false; }
    }) }, marka, model, yil, buton), sonuc);
}
