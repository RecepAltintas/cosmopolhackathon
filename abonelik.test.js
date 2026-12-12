const test = require('node:test');
const assert = require('node:assert/strict');
const ai = require('./ai');
const { videolar } = require('./data/db.json');
const v = videolar.find(x => x.ustaId !== videolar[0].ustaId);

for (const paket of ['baslangic', 'profesyonel', 'premium']) {
  test(paket + ' abonelik ve sıralama', async t => {
    const fs = require('node:fs');
    const file = require('node:path').join(require('node:os').tmpdir(), require('node:crypto').randomUUID() + '.json');
    process.env.ABONELIK_DOSYA = file;
    t.after(() => fs.unlinkSync(file));
    delete require.cache[require.resolve('./server')];
    const server = require('./server');
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    t.after(() => server.close());
    t.mock.method(ai, 'esles', async () => ({
      sonuclar: [videolar[0], v].map(x => ({ id: x.id, uyum: 'yüksek' }))
    }));
    async function api(yol, body, kod = 200) {
      const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + yol,
        body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await r.json();
      assert.equal(r.status, kod, yol + ' ' + data.hata);
      return data;
    }
    const ara = async () => (await api('esles', { sikayet: 'ses geliyor' })).sonuclar[0].id;
    assert.equal(await ara(), videolar[0].id);
    const is = await api('talep', { videoId: v.id, ad: 'Deneme', telefon: '5550000000' });
    await api('gittim', is, 409);
    const profil = () => api('usta?id=' + v.ustaId);
    const a = (await profil()).abonelik;
    assert.ok(a.deneme && a.uygun && a.son > Date.now() + 88 * 86400000);
    assert.equal(a.paket, 'premium');
    const sec = { ustaId: v.ustaId, paket };
    await api('abone', sec, 409);
    await api('deneme-bitir', sec);
    await api('talep-yanit', { ...is, kabul: true }, 409);
    await api('talep', { videoId: v.id, ad: 'Test', telefon: '5550000000' }, 409);
    const p = await api('abone', sec);
    assert.equal(p.limit, { baslangic: 10, profesyonel: 30, premium: null }[paket]);
    await api('talep-yanit', { ...is, kabul: true });
    await api('gittim', is);
    await api('geldi', is);
    await api('gittim', is);
    assert.equal((await profil()).dogrulanan, 1);
    assert.equal(await ara(), v.id);
    for (let i = 1; i < (p.limit || 31); i++) {
      const x = await api('talep', { videoId: v.id, ad: 'Test', telefon: '5550000000' });
      await api('talep-yanit', { ...x, kabul: true });
    }
    assert.equal((await profil()).abonelik.uygun, !p.limit);
    await api('sifirla', {});
    assert.equal((await profil()).dogrulanan, 0);
  });
}
