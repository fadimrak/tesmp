// node test.mjs   (canlı kontrol: node test.mjs --net)
import assert from 'node:assert';
import worker, { parse, ilk100 } from './index.js';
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
if (process.argv.includes('--net')) {
  assert.equal((await (await get('/heroartzz')).json()).name, 'heroartzz');
  assert.equal((await get('/zzqqxxyy12')).status, 404);
}
console.log('tamam');
