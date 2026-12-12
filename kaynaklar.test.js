const test = require('node:test');
const assert = require('node:assert/strict');
const { kodBul, aracKaydi } = require('./kaynaklar');

test('OBDex kodu belirtilerle birlikte çevrimdışı eşleşir', () => {
  const sonuc = kodBul('p0480 P0480');
  assert.equal(sonuc.length, 1);
  assert.match(sonuc[0].baslik, /fanı/);
  assert.ok(sonuc[0].belirtiler.length);
  const videolar = require('./data/db.json').videolar;
  const [ilk] = require('./ai').yedekEsles(sonuc[0].baslik, videolar).sonuclar;
  assert.match(videolar.find(v => v.id === ilk.id).neden, /fanı/);
  assert.deepEqual(kodBul('XP0480A'), []);
});

test('Geri çağırma servisi kapalıyken şikâyetler özetlenir', async t => {
  t.mock.method(global, 'fetch', async url => {
    if (url.includes('/recalls/')) throw Error('offline');
    return Response.json({ results: [{ components: 'ENGINE,BRAKES', vin: 'private' }, { components: 'ENGINE' }] });
  });
  assert.deepEqual(await aracKaydi('A','B','2010'), {
    kampanyalar: null, sikayetler: { adet: 2, ilk: [['ENGINE',2],['BRAKES',1]] }
  });
});
