// node test.mjs
import fs from 'node:fs';
import assert from 'node:assert';
import { FARMS, SPAWNERS, profit, expected } from './farms.js';
const { P, list, crafts, trades } = JSON.parse(fs.readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

for (const f of FARMS) {
  for (const [id] of [...f.out, ...(f.cost ?? [])]) assert(P[id] != null, `${f.id}: ${id} fiyatı yok`);
  assert(Number.isFinite(profit(f, P)), f.id);
}
for (const [n, l] of SPAWNERS) for (const [id] of l) assert(P[id] != null, `${n}: ${id} fiyatı yok`);
assert.equal(new Set(FARMS.map((f) => f.id)).size, FARMS.length);
const fake = { rate: 10, setup: 5, risk: 5, conf: 'A', out: [['a', 2]], cost: [['b', 1]] }, prices = { a: 3, b: 1 };
assert.equal(profit(fake, prices), 50);
assert.equal(profit(fake, prices, 10, 0.5), 20); // nerf geliri keser, gideri kesmez
assert.equal(expected(fake, prices, { hours: 1, days: 5, caution: 1 }), 0); // kurulum tüm süreyi yer
assert(list.length > 1000 && crafts.every((c) => c.val > c.cost) && trades.every((t) => t.val > t.cCost && t.cured >= 1));
// Yinelenen id bağlantıları ve form alanlarını sessizce bozar
const ids = [...fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').split('<script')[0].matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, 'yinelenen id');
const art = fs.readFileSync(new URL('./fx.js', import.meta.url), 'utf8').match(/const ART = \{([\s\S]*?)\n\};/)[1];
for (const [, n, a] of art.matchAll(/(\w+): '([^']+)'/g)) assert.equal(a.length, 64, `ikon ${n} 8x8 değil`);
// Her farmın örneği olmalı, adresler doğru biçimde olmalı. --net ile canlı kontrol
const { LINKS, CATS, FARMS: F } = await import('./farms.js');
assert.deepEqual(Object.keys(LINKS).sort(), F.map((f) => f.id).sort(), 'farm ve örnek listesi uyuşmuyor');
assert.deepEqual(Object.values(CATS).flat().sort(), F.map((f) => f.id).sort(), 'farm ve tür listesi uyuşmuyor');
const ico = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(/const ICO = \{([\s\S]*?)\};/)[1];
for (const f of F) { const n = ico.match(new RegExp(`\\b${f.id}: '(\\w+)'`))?.[1]; assert(n && art.includes(`  ${n}: '`), `${f.id}: ikon yok`); }
for (const [k, { v, r }] of Object.entries(LINKS)) { assert.ok(r.length, k); for (const x of v) assert.match(x[0], /^[\w-]{11}$/, k); for (const x of r) assert.equal(new URL(x[1]).protocol, 'https:', k); }
// Farm kartları: fiyat, ikon, bağlantı ve kimlikler
const { DESIGNS, BEST, ZOR, gross, net } = await import('./farms.js');
assert.equal(DESIGNS.length, 60); assert.equal(new Set(DESIGNS.map((d) => d.id)).size, 60);
assert.equal(net({ out: [['a', 10]], cost: [['b', 40]] }, prices), -10);
for (const d of DESIGNS) {
  assert(gross(d, P) > 0 && Number.isFinite(net(d, P)), `${d.id}: fiyat yok`); assert(['Bitki', 'Yaratık', 'Hayvan', 'Demir ve altın', 'Taş ve maden'].includes(d.kat), `${d.id}: tür`); assert([undefined, 'oto', 'yari', 'el'].includes(d.tip), d.id); assert(art.includes(`  ${d.ico}: '`), `${d.id}: ikon yok`); assert(ZOR[d.zor], d.id);
  assert(d.ne && d.adim.length && d.arti.length && d.eksi.length && d.v.length + d.r.length, `${d.id}: eksik bilgi`);
  assert(!d.rel || F.some((f) => f.id === d.rel), `${d.id}: ${d.rel} yok`);
  for (const x of d.v) assert.match(x[0], /^[\w-]{11}$/, d.id); for (const x of d.r) assert.equal(new URL(x[1]).protocol, 'https:', d.id);
}
for (const [t, id] of BEST) assert(DESIGNS.some((d) => d.id === id), t);
// Oyuncuya göre öneri
const { suit } = await import('./farms.js');
const who = (h, placed, broken, mobs, days = 10) => suit({ playtime_seconds: h * 3600, blocks_placed: placed, blocks_broken: broken, mobs_killed: mobs, first_seen_at: '2026-12-01T00:00:00Z', last_seen_at: new Date(Date.UTC(2026, 11, 1 + days)).toISOString() }, P);
const yeni = who(2, 100, 400, 20), usta = who(300, 2e5, 1e5, 9000), sakin = who(50, 1500, 1000, 100), sifir = who(0, 0, 0, 0, 0);
assert.deepEqual([yeni.level, usta.level, sakin.level, sifir.level], [0, 3, 1, 0]);
for (const s of [yeni, usta, sakin, sifir]) { assert.equal(s.big.length, 3); assert(s.big.every((d) => net(d, P) > 0 && d.zor <= s.level + 1)); assert(s.small.every((f) => f.stage <= s.level && !f.end)); }
assert.equal(yeni.small.length, 3); assert(sakin.likes.sakin && !usta.likes.sakin && !yeni.likes.sakin);
assert(sakin.big.every((d) => d.tip === 'oto') && who(60, 3000, 5000, 9000).big.filter((d) => d.kat === 'Yaratık').length > 1 && who(60, 4000, 4e4, 1500).big.some((d) => d.kat === 'Taş ve maden')); // tarz sonucu değiştirir
if (process.argv.includes('--net')) {
  const urls = [...Object.values(LINKS), ...DESIGNS].flatMap(({ v, r }) => [...v.map((x) => ['https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=' + x[0], x[2]]), ...r.map((x) => [x[1]])]);
  // 401: video var ama gömmeye kapalı. Forumlar betiklere 403 döner, onları tarayıcıda aç
  await Promise.all(urls.map(async ([u, ch]) => { const r = await fetch(u); const a = ch && r.ok ? (await r.json()).author_name : ch; if ((!r.ok && r.status !== 401) || a !== ch) console.log(r.status, u, a ?? ''); }));
}
console.log('tamam');
