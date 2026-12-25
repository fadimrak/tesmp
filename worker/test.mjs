// node test.mjs   (canlı kontrol: node test.mjs --net)
import assert from 'node:assert';
import worker, { parse } from './index.js';
const page = (p) => `<script data-url="/api/v1/footer">{}</script><script type="application/json" data-url="/api/v1/players/a" data-ttl="60">${JSON.stringify({ status: 200, body: JSON.stringify({ profile: p }) })}</script>`;
assert.equal(parse(page({ uuid: 'u', kills: 3 })).kills, 3);
assert.throws(() => parse('<html></html>'));
assert.throws(() => parse(page({ uuid: 'u' })));
const get = (path, origin = 'https://tesmp.fadimrak.xyz') => worker.fetch(new Request('https://w' + path, { headers: { Origin: origin } }));
for (const p of ['/', '/a/b', '/%2e%2e', '/a?b', '/' + 'a'.repeat(17)]) assert.equal((await get(p)).status, 400, p);
assert.equal((await get('/', 'https://baska.site')).headers.get('Access-Control-Allow-Origin'), null);
if (process.argv.includes('--net')) {
  assert.equal((await (await get('/heroartzz')).json()).name, 'heroartzz');
  assert.equal((await get('/zzqqxxyy12')).status, 404);
}
console.log('tamam');
