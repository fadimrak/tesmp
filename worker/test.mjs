// node test.mjs   (canlı kontrol: node test.mjs --net)
import assert from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import worker, { parse, ilk100, temizle } from './index.js';
const page = (p) => `<script data-url="/api/v1/footer">{}</script><script type="application/json" data-url="/api/v1/players/a" data-ttl="60">${JSON.stringify({ status: 200, body: JSON.stringify({ profile: p }) })}</script>`;
assert.equal(parse(page({ uuid: 'u', kills: 3 })).kills, 3);
assert.throws(() => parse('<html></html>'));
assert.throws(() => parse(page({ uuid: 'u' })));
const get = (path, origin = 'https://tesmp.fadimrak.xyz') => worker.fetch(new Request('https://w' + path, { headers: { Origin: origin } }));
for (const p of ['/', '/a/b', '/%2e%2e', '/..a', '/a?b', '/' + 'a'.repeat(17)]) assert.equal((await get(p)).status, 400, p);
assert.equal((await get('/', 'https://baska.site')).headers.get('Access-Control-Allow-Origin'), null);
// İlk 100'deki oyuncunun adı bir kez yazılır, ötekiler yazılmaz, depo bozulsa da kart gelir
assert(ilk100({ places: { deaths: 1, playtime: 900 } }) && !ilk100({ places: { deaths: 101 } }) && !ilk100({}));
const kv = new Map(), isler = [], asil = globalThis.fetch;
let yaz = 0; const env = { ADLAR: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { yaz++; kv.set(k, v); }, list: async () => ({ keys: [...kv.keys()].map((name) => ({ name })) }) } };
const sor = async (path, e = env) => { const r = await worker.fetch(new Request('https://w' + path), e, { waitUntil: (p) => isler.push(p) }); await Promise.all(isler); return r.json(); };
globalThis.fetch = async (u) => new Response(page({ name: u.split('/').pop(), uuid: 'u', kills: 0, places: { deaths: u.endsWith('iyi') ? 7 : 5000 } }));
for (const p of ['/iyi', '/iyi', '/orta', '/.orta']) await sor(p);
assert.equal((await sor('/.Bedrock_1')).name, '.Bedrock_1');
assert.deepEqual([await sor('/ilk-100'), yaz], [['iyi'], 1]);
console.error = () => {}; assert.equal((await sor('/iyi', { ADLAR: { get: async () => { throw new Error('kv'); } } })).name, 'iyi');
globalThis.fetch = asil;
// Yorumlar: gerçek SQLite üstünde yaz, oku, sil. Başkasının yorumu silinmez, yabancı site yazamaz
const sql = new DatabaseSync(':memory:'), hazirla = (q, a = []) => ({ bind: (...b) => hazirla(q, b), all: async () => ({ results: sql.prepare(q).all(...a) }), first: async (k) => sql.prepare(q).get(...a)?.[k] ?? null, run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }) });
let hak = 99; const ye = { YORUM: { prepare: hazirla, batch: async (l) => { for (const x of l) await x.run(); } }, HIZ: { limit: async () => ({ success: hak-- > 0 }) }, YONETICI: 'cok-gizli-sifre' };
const yo = async (method, yol, body, h = {}) => { const r = await worker.fetch(new Request('https://w/yorum/' + yol, { method, headers: { Origin: 'https://tesmp.fadimrak.xyz', ...h }, body: body && JSON.stringify(body) }), ye); return [r.status, r.status === 204 ? r.headers.get('Access-Control-Allow-Methods') : await r.json(), r.headers.get('Cache-Control')]; };
const [d1, y1] = await yo('POST', 'mikro-kakao', { ad: 'fadimrak', metin: ' Kurdum, <b>çalışıyor</b>\n\n\n\ntamam ' }); assert.equal(d1, 200); assert.equal(y1.metin, 'Kurdum, <b>çalışıyor</b>\n\ntamam');
assert.equal((await yo('POST', 'mikro-kakao', { ad: 'fadimrak', metin: y1.metin }))[0], 409);
const [, l1, onb] = await yo('GET', 'mikro-kakao'); assert.deepEqual(l1.map((x) => Object.keys(x).join()), ['id,ad,metin,t']); assert.equal(onb, 'no-store'); assert.deepEqual((await yo('GET', 'buz'))[1], []);
assert.equal((await yo('POST', 'buz', { ad: 'abc', metin: 'merhaba' }, { Origin: 'https://baska.site' }))[0], 403);
for (const a of ['', 'yanlis', 'undefined']) assert.equal((await yo('DELETE', y1.id, null, { 'X-Anahtar': a }))[0], 403);
assert.equal((await yo('DELETE', y1.id, null, { 'X-Anahtar': y1.anahtar }))[0], 200);
const [, y2] = await yo('POST', 'buz', { ad: '.Bedrock_1', metin: 'güzel farm' }); assert.equal((await yo('DELETE', y2.id, null, { 'X-Anahtar': 'cok-gizli-sifre' }))[0], 200);
delete ye.YONETICI; const [, y3] = await yo('POST', 'buz', { ad: 'abc', metin: 'şifre yokken' }); for (const a of ['undefined', '', 'cok-gizli-sifre']) assert.equal((await yo('DELETE', y3.id, null, { 'X-Anahtar': a }))[0], 403);
assert.deepEqual((await yo('OPTIONS', 'buz')).slice(0, 2), [204, 'GET, POST, DELETE']); assert.equal((await yo('PUT', 'buz'))[0], 405);
hak = 0; assert.equal((await yo('POST', 'buz', { ad: 'abc', metin: 'çok hızlı' }))[0], 429);
for (const metin of ['ab', 'x'.repeat(401), 'gel https://a.b', 'discord.gg/abc', 'amk ya', 'SİKTİR git', 'bu ne orospu çocuğu']) assert(temizle({ ad: 'abc', metin }).hata, metin);
for (const metin of ['klasik farm, tamam', 'sık sık bozuluyor', 'ürünü götür sat', 'amaç para', 'pike ile sikke', 'tesmp.net fiyatı 8$', 'Götürdüm, piston eksik']) assert(!temizle({ ad: 'abc', metin }).hata, metin);
for (const v of [{ ad: 'a b', metin: 'merhaba' }, { ad: 'abc', metin: 'merhaba', site: 'x' }, {}]) assert(temizle(v).hata);
if (process.argv.includes('--net')) {
  assert.equal((await (await get('/heroartzz')).json()).name, 'heroartzz');
  assert.equal((await get('/zzqqxxyy12')).status, 404);
}
console.log('tamam');
