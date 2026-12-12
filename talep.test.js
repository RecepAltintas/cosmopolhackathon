const test = require('node:test');
const assert = require('node:assert/strict');

test('tekrar talep kuralı gönderen kişiye göre çalışır', async (t) => {
  const fs = require('node:fs');
  const file = require('node:path').join(require('node:os').tmpdir(), require('node:crypto').randomUUID() + '.json');
  process.env.ABONELIK_DOSYA = file;
  t.after(() => fs.unlinkSync(file));
  const server = require('./server');
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const api = async (yol, body, kod = 200) => {
    const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + yol,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal(r.status, kod, yol);
    return r.json();
  };
  const { videolar } = require('./data/db.json');
  const [a, b] = videolar.filter((v) => v.ustaId === 'u1');
  const baska = videolar.find((v) => v.ustaId !== 'u1');
  const ayse = { sikayet: 'Uğultu', ad: 'Ayşe', telefon: '0500 000 00 01' };
  const mehmet = { sikayet: 'Uğultu', ad: 'Mehmet', telefon: '0500 000 00 02' };
  const ilk = await api('talep', { ...ayse, videoId: a.id });
  await api('talep', { ...mehmet, videoId: a.id });
  await api('talep', { ...ayse, telefon: '05000000001', videoId: b.id }, 409);
  await api('talep', { ...ayse, videoId: baska.id });
  await api('talep-yanit', { ...ilk, kabul: false });
  await api('talep', { ...ayse, videoId: a.id });
});
