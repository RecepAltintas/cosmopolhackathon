const kodlar = require('./data/obdex.json');
const turkce = {
  P0480: 'Radyatör fanı 1 kontrol devresi', P0481: 'Radyatör fanı 2 kontrol devresi',
  P0217: 'Motor harareti', P0562: 'Düşük sistem voltajı', P0300: 'Birden fazla silindirde rastgele tekleme',
  P0420: 'Katalizör verimi eşik altında (1. sıra)', P0171: 'Fakir karışım (1. sıra)',
  P0128: 'Motor soğutma suyu sıcaklığı termostat çalışma değerinin altında',
};
function kodBul(metin) {
  const liste = metin.toUpperCase().match(/\b[PCBU][0-3][A-F0-9]{3}\b/g);
  return [...new Set(liste)].slice(0, 3).map(kod => {
    const [baslik, belirtiler, nedenler] = kodlar[kod] || [];
    return { kod, baslik: turkce[kod] || baslik, belirtiler, nedenler };
  });
}

const onbellek = new Map();
async function sorgu(tur, param) {
  const url = 'https://api.nhtsa.gov/' + tur + '/' + tur + 'ByVehicle?' + param;
  const eski = onbellek.get(url);
  if (eski && eski.son > Date.now()) return eski.veri;
  const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Error('NHTSA');
  const { results } = await r.json();
  if (!Array.isArray(results)) throw Error('Veri');
  let veri;
  if (tur === 'recalls') {
    veri = results.map(x => ({ no: x.NHTSACampaignNumber, parca: x.Component,
      surme: x.parkIt === true, disari: x.parkOutSide === true, ozet: x.Summary }));
  } else {
    const say = new Map();
    for (const x of results) {
      for (const c of new Set((x.components || '').split(',').map(s => s.trim()).filter(Boolean))) {
        say.set(c, (say.get(c) || 0) + 1);
      }
    }
    veri = { adet: results.length, ilk: [...say].sort((a,b) => b[1]-a[1]).slice(0,3) };
  }
  if (onbellek.size >= 80) onbellek.delete(onbellek.keys().next().value);
  onbellek.set(url, { veri, son: Date.now() + 3600000 });
  return veri;
}

async function aracKaydi(make, model, modelYear) {
  const param = new URLSearchParams({ make, model, modelYear });
  const [kampanyalar, sikayetler] = await Promise.all(
    ['recalls','complaints'].map(t => sorgu(t, param).catch(() => null)));
  return { kampanyalar, sikayetler };
}
module.exports = { kodBul, aracKaydi };
