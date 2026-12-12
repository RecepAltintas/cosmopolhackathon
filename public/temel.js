const $ = (s) => document.querySelector(s);

// Metinler hep textContent ile yazılır, dışarıdan gelen veri HTML olarak çalışmaz.
function h(etiket, ozellik = {}, ...cocuk) {
  const [ad, ...sinif] = etiket.split('.');
  const el = document.createElement(ad);
  if (sinif.length) el.className = sinif.join(' ');
  for (const [k, v] of Object.entries(ozellik)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...cocuk.flat().filter((c) => c != null && c !== false));
  return el;
}

let bildirimSayaci;
function bildir(m) {
  $('#bildirim').textContent = m;
  clearTimeout(bildirimSayaci);
  bildirimSayaci = setTimeout(() => { $('#bildirim').textContent = ''; }, 4500);
}

async function api(yol, veri) {
  let r;
  try {
    r = await fetch('/api/' + yol, veri && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) });
  } catch { throw new Error('Sunucuya ulaşılamadı. Uygulamanın açık olduğunu kontrol et.'); }
  const j = await r.json();
  if (!r.ok) throw new Error(j.hata);
  return j;
}
const dene = (f) => async (...a) => { try { await f(...a); } catch (e) { bildir(e.message); } };

const tl = (n) => n.toLocaleString('tr-TR') + ' TL';
const fiyat = (v) => {
  if (v.fiyatMin != null && v.fiyatMax != null) return `${v.fiyatMin.toLocaleString('tr-TR')} – ${tl(v.fiyatMax)}`;
  if (v.fiyatMin ?? v.fiyatMax) return `Yaklaşık ${tl(v.fiyatMin ?? v.fiyatMax)}`;
  return 'Fiyatı usta söyleyecek';
};
