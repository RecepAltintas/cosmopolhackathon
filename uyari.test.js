const test = require('node:test');
const assert = require('node:assert/strict');
const { tehlikeUyarisi } = require('./ai');

test('tehlikeli şikâyette yapay zekâ olmadan da uyarı çıkar', () => {
  for (const m of ['Fren tutmuyor', 'frenler hiç tutmuyor', 'Motor: Hararet', 'kaputtan duman çıkıyor', 'içeride benzin kokusu var', 'direksiyon kilitlendi']) {
    assert.ok(tehlikeUyarisi(m), m);
  }
  for (const m of ['Ön sağ: Uğultu (hızlanınca)', 'Titreme (frende)', 'klimadan kötü koku geliyor']) assert.equal(tehlikeUyarisi(m), '', m);
});
