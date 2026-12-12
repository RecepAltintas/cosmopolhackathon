# UstaGöster

Arabandaki sesi anlat, aynı arızayı daha önce çözmüş ustayı bul.

## Çalıştırma

    node server.js

Sonra http://localhost:4173 adresini aç. Kurulacak paket yok (Node 20+).
Yapay zekâ için bilgisayarda oturumu açık Antigravity CLI (`agy`) gerekir. Ulaşılamazsa uygulama kelime eşleştirmesiyle çalışır ve bunu ekranda söyler.

- `server.js`: sunucu ve talep akışı
- `ai.js`: yapay zekâ istekleri ve yedek eşleştirme
- `data/db.json`: örnek ustalar ve videolar
- `public/`: müşteri ve usta ekranları

50 TL ödeme simülasyondur. Müşteri talepleri diske yazılmaz.
