// Bağımlılık yok: `node server.js` yeter.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ai = require('./ai');

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC = path.join(__dirname, 'public');
const DB = path.join(__dirname, 'data', 'db.json');

const oku = () => JSON.parse(fs.readFileSync(DB, 'utf8'));
function yaz(veri) {
  fs.writeFileSync(DB + '.tmp', JSON.stringify(veri, null, 2) + '\n');
  fs.renameSync(DB + '.tmp', DB);
}

class Hata extends Error {
  constructor(kod, mesaj) { super(mesaj); this.kod = kod; }
}

function youtubeId(girdi) {
  let u;
  try { u = new URL(String(girdi).trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www|m)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.split('/')[1];
  else if (host === 'youtube.com') {
    id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/) || [])[1];
  }
  return /^[\w-]{11}$/.test(id || '') ? id : null;
}

async function youtubeBilgi(id) {
  const hedef = 'https://www.youtube.com/oembed?format=json&url=' +
    encodeURIComponent('https://www.youtube.com/watch?v=' + id);
  let r;
  try { r = await fetch(hedef, { signal: AbortSignal.timeout(8000) }); }
  catch { throw new Hata(502, 'YouTube’a ulaşılamadı. İnterneti kontrol edip tekrar dene.'); }
  if (!r.ok) throw new Hata(422, 'Bu video bulunamadı ya da başka sitede oynatmaya kapalı. Başka bir video dene.');
  const j = await r.json();
  return { baslik: j.title, kanal: j.author_name };
}

const metin = (v, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const sayi = (v) => (v === '' || v == null || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Math.round(Number(v)));

async function govde(req) {
  if (!(req.headers['content-type'] || '').startsWith('application/json')) throw new Hata(415, 'JSON bekleniyor.');
  const parcalar = [];
  let boy = 0;
  for await (const p of req) {
    boy += p.length;
    if (boy > 64 * 1024) throw new Hata(413, 'Metin çok uzun.');
    parcalar.push(p);
  }
  try { return JSON.parse(Buffer.concat(parcalar).toString('utf8')); }
  catch { throw new Hata(400, 'Geçersiz istek.'); }
}

const UCRET = 50;
// Talepler kişisel bilgi içerir: yalnızca bellekte durur, sunucu kapanınca silinir.
let talepler = [];
let sayac = new Map();
const artir = (id, alan) => {
  const s = sayac.get(id) || { izlenme: 0, musteri: 0 };
  s[alan] += 1;
  sayac.set(id, s);
};
const sayili = (v) => {
  const s = sayac.get(v.id) || { izlenme: 0, musteri: 0 };
  return { ...v, izlenme: v.izlenme + s.izlenme, musteri: v.musteri + s.musteri };
};
const bul = (liste, id, ad) => liste.find((x) => x.id === id) || (() => { throw new Hata(404, ad + ' bulunamadı.'); })();

// Müşteri ödeme öncesinde ustanın kimliğini ele veren hiçbir alanı almaz (ad, dükkân, telefon, video linki).
const gizliKart = (v, u) => ({
  id: v.id, arac: v.arac, belirti: v.belirti, neden: v.neden, cozum: v.cozum,
  fiyatMin: v.fiyatMin, fiyatMax: v.fiyatMax, bolge: v.bolge, video: Boolean(v.youtubeId),
  semt: u.semt, uzmanlik: u.uzmanlik, yil: u.yil, yorumlar: u.yorumlar,
});

const musteriTalebi = (t, db) => {
  const u = bul(db.ustalar, t.ustaId, 'Usta');
  const v = db.videolar.find((x) => x.id === t.videoId);
  const temel = { id: t.id, durum: t.durum, ozet: t.ozet, semt: u.semt };
  return t.durum !== 'kabul' ? temel : {
    ...temel, ad: u.ad, dukkan: u.dukkan, telefon: u.telefon, adres: u.adres,
    video: v && { youtubeId: v.youtubeId, kanal: v.kanal, baslik: v.baslik, cozum: v.cozum },
  };
};
const ustaTalebi = (t) => {
  const { ad, telefon, ...acik } = t;
  return t.durum === 'kabul' ? t : acik;
};

const uclar = {
  'GET /api/ustalar': async () => oku().ustalar.map(({ id, ad, semt }) => ({ id, ad, semt })),

  'GET /api/usta': async (req, q) => {
    const db = oku();
    const u = bul(db.ustalar, q.get('id'), 'Usta');
    return {
      usta: u, ucret: UCRET,
      videolar: db.videolar.filter((v) => v.ustaId === u.id).map(sayili),
      talepler: talepler.filter((t) => t.ustaId === u.id).map(ustaTalebi),
    };
  },

  'GET /api/taleplerim': async () => { const db = oku(); return talepler.map((t) => musteriTalebi(t, db)); },

  'POST /api/analiz': async (req) => {
    const b = await govde(req);
    const id = youtubeId(b.url);
    if (!id) throw new Hata(400, 'Geçerli bir YouTube linki yapıştır.');
    if (oku().videolar.some((v) => v.youtubeId === id)) throw new Hata(409, 'Bu video zaten ekli.');
    const bilgi = await youtubeBilgi(id);
    return { youtubeId: id, ...bilgi, ...(await ai.kartCikar({ ...bilgi, anlatim: metin(b.anlatim, 12000) })) };
  },

  'POST /api/videolar': async (req) => {
    const b = await govde(req);
    const id = youtubeId('https://youtu.be/' + metin(b.youtubeId, 20));
    if (!id) throw new Hata(400, 'Video bilgisi eksik.');
    const bilgi = await youtubeBilgi(id);
    const db = oku();
    bul(db.ustalar, b.ustaId, 'Usta');
    if (db.videolar.some((v) => v.youtubeId === id)) throw new Hata(409, 'Bu video zaten ekli.');
    const kayit = {
      id: 'v' + crypto.randomUUID().slice(0, 8), ustaId: b.ustaId, youtubeId: id,
      kanal: bilgi.kanal, baslik: bilgi.baslik,
      arac: metin(b.arac), belirti: metin(b.belirti), neden: metin(b.neden), cozum: metin(b.cozum, 800),
      bolge: ai.BOLGELER.includes(b.bolge) ? b.bolge : 'diger',
      fiyatMin: sayi(b.fiyatMin), fiyatMax: sayi(b.fiyatMax), acik: b.acik === true, izlenme: 0, musteri: 0,
    };
    if (!kayit.belirti) throw new Hata(400, 'Belirti boş olamaz, müşteri seni bununla buluyor.');
    if (kayit.fiyatMin != null && kayit.fiyatMax != null && kayit.fiyatMin > kayit.fiyatMax) {
      throw new Hata(400, 'En düşük fiyat en yüksekten büyük olamaz.');
    }
    db.videolar.unshift(kayit);
    yaz(db);
    return kayit;
  },

  'POST /api/gorunurluk': async (req) => {
    const b = await govde(req);
    const db = oku();
    const v = bul(db.videolar, b.id, 'Video');
    if (v.ustaId !== b.ustaId) throw new Hata(403, 'Bu video sana ait değil.');
    v.acik = b.acik === true;
    yaz(db);
    return { acik: v.acik };
  },

  'POST /api/sil': async (req) => {
    const b = await govde(req);
    const db = oku();
    bul(db.videolar, b.id, 'Video');
    db.videolar = db.videolar.filter((v) => v.id !== b.id);
    yaz(db);
    return { tamam: true };
  },

  'POST /api/esles': async (req) => {
    const b = await govde(req);
    const usta = b.mod === 'usta';
    const sikayet = metin(b.sikayet, 1000);
    if (sikayet.length < 5) throw new Hata(400, 'Arızayı birkaç kelimeyle anlat.');
    const db = oku();
    const s = await ai.esles({ sikayet, soru: metin(b.soru), cevap: metin(b.cevap), usta,
      // Usta izin vermediyse videosu diğer ustaların aramasına hiç girmez.
      liste: usta ? db.videolar.filter((v) => v.acik) : db.videolar });
    const harita = new Map(db.videolar.map((v) => [v.id, v]));
    const gorulen = new Set();
    const sonuclar = s.sonuclar
      .filter((x) => harita.has(x.id) && !gorulen.has(x.id) && gorulen.add(x.id))
      .slice(0, 4)
      .map((x) => {
        const v = harita.get(x.id);
        const u = bul(db.ustalar, v.ustaId, 'Usta');
        return { ...(usta ? { ...sayili(v), usta: u.ad, semt: u.semt } : gizliKart(v, u)), eslesme: x.neden, uyum: x.uyum };
      });
    return { ...s, sonuclar };
  },

  'POST /api/izle': async (req) => {
    const b = await govde(req);
    bul(oku().videolar, b.id, 'Video');
    artir(b.id, 'izlenme');
    return { tamam: true };
  },

  'POST /api/talep': async (req) => {
    const b = await govde(req);
    const v = bul(oku().videolar, b.videoId, 'Video');
    const t = {
      id: 't' + crypto.randomUUID().slice(0, 8), videoId: v.id, ustaId: v.ustaId, durum: 'bekliyor',
      sikayet: metin(b.sikayet, 1000), ozet: metin(b.ozet) || metin(b.sikayet), benzer: v.neden, bolge: v.bolge,
      ad: metin(b.ad, 60), telefon: metin(b.telefon, 20),
    };
    if (!t.ad || t.telefon.replace(/\D/g, '').length < 10) throw new Hata(400, 'Adını ve telefonunu yaz, usta seni arayabilsin.');
    if (talepler.some((x) => x.videoId === v.id && x.sikayet === t.sikayet && x.durum === 'bekliyor')) {
      throw new Hata(409, 'Bu ustaya talebin zaten gitti.');
    }
    talepler.unshift(t);
    return { id: t.id, ustaId: t.ustaId };
  },

  // Ödeme simülasyon: gerçek para hareketi yok.
  'POST /api/talep-yanit': async (req) => {
    const b = await govde(req);
    const t = bul(talepler, b.id, 'Talep');
    if (t.ustaId !== b.ustaId) throw new Hata(403, 'Bu talep sana ait değil.');
    if (t.durum !== 'bekliyor') throw new Hata(409, 'Bu talep zaten yanıtlandı.');
    t.durum = b.kabul === true ? 'kabul' : 'red';
    if (t.durum === 'kabul') artir(t.videoId, 'musteri');
    return ustaTalebi(t);
  },

  'POST /api/sifirla': async (req) => { await govde(req); talepler = []; sayac = new Map(); return { tamam: true }; },
};

// Kapak resmi sunucudan geçer, yoksa adresindeki video kimliği ustayı ele verir.
async function kapak(id, res) {
  const v = oku().videolar.find((x) => x.id === id);
  if (!v || !v.youtubeId) throw new Hata(404, 'Kapak yok.');
  const r = await fetch(`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Hata(502, 'Kapak alınamadı.');
  const veri = Buffer.from(await r.arrayBuffer());
  res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=3600' });
  res.end(veri);
}

const TIP = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

http.createServer(async (req, res) => {
  const { pathname: yol, searchParams } = new URL(req.url, 'http://x');
  // YouTube oynatıcısı, sayfanın adresini görmezse videoyu açmıyor.
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const json = (kod, v) => {
    res.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(v));
  };
  const uc = uclar[`${req.method} ${yol}`];
  if (uc) {
    try { json(200, await uc(req, searchParams)); }
    catch (e) {
      if (!(e instanceof Hata)) console.error(e);
      json(e.kod && e instanceof Hata ? e.kod : 500, { hata: e instanceof Hata ? e.message : 'Bir şeyler ters gitti, tekrar dene.' });
    }
    return;
  }
  if (req.method === 'GET' && yol.startsWith('/kapak/')) {
    try { await kapak(yol.slice(7), res); } catch { json(404, { hata: 'Kapak yok.' }); }
    return;
  }
  const dosya = path.join(PUBLIC, path.normalize(yol === '/' ? '/index.html' : yol));
  if (req.method !== 'GET' || !dosya.startsWith(PUBLIC + path.sep) || !fs.existsSync(dosya) || !fs.statSync(dosya).isFile()) {
    return json(404, { hata: 'Bulunamadı.' });
  }
  res.writeHead(200, { 'Content-Type': (TIP[path.extname(dosya)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
  fs.createReadStream(dosya).pipe(res);
}).listen(PORT, HOST, () => console.log(`Hazır: http://localhost:${PORT}`));
