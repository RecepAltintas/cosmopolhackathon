const test = require('node:test');
const assert = require('node:assert/strict');

test('yalnızca doğrulanmış iş, bir kez puanlanır', async (t) => {
  const fs = require('node:fs');
  const file = require('node:path').join(require('node:os').tmpdir(), require('node:crypto').randomUUID() + '.json');
  process.env.ABONELIK_DOSYA = file;
  t.after(() => fs.unlinkSync(file));
  const server = require('./server');
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const api = async (yol, body, kod = 200) => {
    const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + yol,
      body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal(r.status, kod, yol);
    return r.json();
  };
  const v = require('./data/db.json').videolar[0];
  const is = await api('talep', { videoId: v.id, sikayet: 'ses var', ad: 'Ayşe Yılmaz', telefon: '5550000000' });
  await api('talep-yanit', { ...is, kabul: true });
  await api('gittim', is);
  await api('puan', { id: is.id, puan: 5 }, 409);
  await api('geldi', is);
  for (const puan of [0, 6, 4.5, '5']) await api('puan', { id: is.id, puan }, 400);
  await api('puan', { id: is.id, puan: 4, metin: 'Arızayı iyi anlattı' });
  await api('puan', { id: is.id, puan: 1 }, 409);
  const [ilk] = (await api('usta?id=' + v.ustaId)).usta.yorumlar;
  assert.deepEqual(ilk, { puan: 4, metin: 'Arızayı iyi anlattı', ad: 'Ayşe', dogrulandi: true });
});
