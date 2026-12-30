// node test.mjs
import fs from 'node:fs';
import assert from 'node:assert';
import { SPAWNERS, DESIGNS, BEST, ZOR, gross, net, suit, SEMA, BIREBIR, KENDI, MOBCAP, kemik, sandik, parca, shard, spawner, PAZAR } from './farms.js';
const { P, list, crafts, trades } = JSON.parse(fs.readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

assert(SPAWNERS.length === 9 && SPAWNERS.every(([, , f, xp]) => f > 0 && xp >= 0), 'spawnerın shard fiyatı eksik');
// 360 yaratık: 1440 a (64'lük) + 36 yıpranmış b (istiflenmez, yarı fiyat) → 58,5 slot
{ const s = spawner(['', [['a', 4], ['b', 0.1, 0.5]], 1, 5], { a: 3, b: 10 }); assert(Math.abs(s.para - 4500) < 1e-6 && s.xp === 1800 && Math.abs(s.dolar - 45 / 58.5) < 1e-9, 'spawner hesabı yanlış'); }
for (const [n, l] of SPAWNERS) for (const [id] of l) assert(P[id] != null, `${n}: ${id} fiyatı yok`);
assert(list.length > 1000 && crafts.every((c) => c.val > c.cost) && trades.every((t) => t.val > t.cCost && t.cured >= 1));
// Yinelenen id bağlantıları ve form alanlarını sessizce bozar
const ids = [...fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').split('<script')[0].matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, 'yinelenen id');
const art = fs.readFileSync(new URL('./fx.js', import.meta.url), 'utf8').match(/const ART = \{([\s\S]*?)\n\};/)[1];
for (const [, n, a] of art.matchAll(/(\w+): '([^']+)'/g)) assert.equal(a.length, 64, `ikon ${n} 8x8 değil`);
// Farm kartları: fiyat, ikon, bağlantı ve kimlikler. --net ile bağlantılar canlı denenir
assert.equal(DESIGNS.length, 68); assert.equal(new Set(DESIGNS.map((d) => d.id)).size, 68);
assert.equal(net({ out: [['a', 10]], cost: [['b', 40]] }, { a: 3, b: 1 }), -10);
for (const c of [['bone_block', 1], ['bone_meal', 9]]) assert.equal(net({ out: [['a', 10]], cost: [c] }, { a: 3, bone_block: 3, bone_meal: 1 / 3 }), 22); // masraf sunucu değil oyuncu fiyatından
for (const d of DESIGNS) {
  assert(gross(d, P) > 0 && Number.isFinite(net(d, P)), `${d.id}: fiyat yok`); assert(['Bitki', 'Yaratık', 'Hayvan', 'Demir ve altın', 'Taş ve maden'].includes(d.kat), `${d.id}: tür`); assert([undefined, 'oto', 'yari', 'el'].includes(d.tip), d.id); assert(art.includes(`  ${d.ico}: '`), `${d.id}: ikon yok`); assert(ZOR[d.zor], d.id);
  assert(d.ne && d.adim.length && d.arti.length && d.eksi.length && d.v.length + d.r.length, `${d.id}: eksik bilgi`);
  for (const x of d.v) assert.match(x[0], /^[\w-]{11}$/, d.id); for (const x of d.r) assert.equal(new URL(x[1]).protocol, 'https:', d.id);
}
// 3D modeller: her farmın dosyası var, blokları tanınıyor, adları Türkçe, ağı kuruluyor
const { coz, orgu } = await import('./3d/goster.js'), { blok, adi, varlik, sayilir } = await import('./3d/bloklar.js'), { litematic } = await import('./3d/sema.js'), { gunzipSync } = await import('node:zlib'), { names } = JSON.parse(fs.readFileSync(new URL('./data.json', import.meta.url), 'utf8'));
assert.deepEqual(fs.readdirSync(new URL('./3d/m/', import.meta.url)).sort(), DESIGNS.map((d) => d.id + '.bin').sort());
for (const { id } of DESIGNS) {
  const m = coz(new Uint8Array(gunzipSync(fs.readFileSync(new URL(`./3d/m/${id}.bin`, import.meta.url))))), [w, h, d] = m.b, B = [undefined, ...m.p.map((s) => blok(s))];
  assert.equal(m.h.length, w * h * d, id); assert(m.h.every((i) => i <= m.p.length), id); assert(['sema', 'video', 'benzer', 'tarif', 'kendi'].includes(m.t) && (m.y || m.t === 'kendi'), `${id}: tasarımcı`);
  for (const s of m.p) { assert(!blok(s).bilinmiyor, `${id}: ${s}`); assert(!/_|undefined/.test(adi(s, names)), `${id}: ${s} adı ${adi(s, names)}`); assert(!sayilir(s) || !/^[a-z]+( [a-z]+)+$/.test(adi(s, names)), `${id}: ${s} adı Türkçe değil`); } for (const v of m.v ?? []) varlik(v[0], v[4]);
  const y = Math.floor(h / 2), at = (x, yy, z) => (x < 0 || z < 0 || yy < 0 || x >= w || z >= d || yy >= h ? 0 : m.h[(yy * d + z) * w + x]); assert(orgu(m, B, y, at, []).every((g) => g.v.every(Number.isFinite) && g.v.length % 8 === 0), id);
}
// Şema dosyası: bloklar Litematica'nın okuduğu sırayla geri okununca modelle aynı çıkmalı
for (const id of ['mikro-kakao', 'pirozom-toz', 'tas-jenerator']) {
  const m = coz(new Uint8Array(gunzipSync(fs.readFileSync(new URL(`./3d/m/${id}.bin`, import.meta.url))))), u = Buffer.from(await litematic(m, id, 'ş').arrayBuffer()), bit = BigInt(Math.max(2, m.p.length.toString(2).length)), o = u.indexOf('BlockStates') + 11;
  const L = Array.from({ length: u.readInt32BE(o) }, (_, i) => u.readBigUInt64BE(o + 4 + i * 8)); assert.equal(L.length, Math.ceil(m.h.length * Number(bit) / 64), id);
  assert(m.h.every((v, i) => { const k = BigInt(i) * bit, j = Number(k >> 6n); return Number(((L[j + 1] ?? 0n) << 64n | L[j]) >> (k & 63n) & (1n << bit) - 1n) === v; }), id + ': şema modelden farklı');
}
// Modelde kuru olan deniz turşusu dosyada da kuru yazılmalı, sulu olan sulu kalmalı
const kuru = async (p) => Buffer.from(await litematic({ b: [1, 1, 1], p: [p], h: [1] }, 'a', '').arrayBuffer()).toString('latin1').match(/waterlogged\0.(true|false)/)?.[1];
assert.deepEqual(await Promise.all(['sea_pickle[pickles=1]', 'sea_pickle[pickles=2,waterlogged=true]', 'tube_coral_wall_fan[facing=east]', 'tube_coral_block', 'glass'].map(kuru)), ['false', 'true', 'false', undefined, undefined]);
// Sıralama: sunucuda sırası olmayan alan atlanır, dosyadaki her kayıt çizilebilir olmalı
const { satir, ALAN } = await import('./siralama.mjs');
assert.deepEqual(satir({ name: 'a', uuid: 'u', team: null, kills: 0, deaths: 5, places: { deaths: 2, playtime: 101 } }), { ad: 'a', uuid: 'u', takim: undefined, s: { deaths: [2, 5] } });
const lb = JSON.parse(fs.readFileSync(new URL('./siralama.json', import.meta.url), 'utf8'));
assert(lb.l.length && !Number.isNaN(Date.parse(lb.t)) && lb.l.every((p) => p.ad && p.uuid && Object.entries(p.s).every(([k, [n, v]]) => ALAN[k] && n > 0 && Number.isFinite(v))), 'sıralama dosyası bozuk');
// Oyundaki menü: sayfa numarası, değer biçimi, eski gezişin yerini yenisi alır
const { cevir, farklar } = await import('./menu.mjs'), kafa = (ad, yazi) => ({ ad, yazi: [yazi], uuid: 'u' }), mt = (t, liste, git, ...esya) => JSON.stringify({ t: `2026-12-27T${t}:00Z`, liste, esya: [...esya, { ad: git[0], yazi: ['Sayfa ' + git[1]] }] });
const mn = cevir([mt('01:00', 'Para', ['Önceki sayfa', '2/8'], kafa('#91 bayat', 'Para: 1K$')), mt('08:01', 'Para', ['Sonraki sayfa', '2/8'], kafa('#1 eski', 'Para: 9M$')), mt('08:02', 'Para', ['Önceki sayfa', '1/8'], kafa('#46 .Bedrock_1', 'Para: 468.2K$')), mt('08:03', 'Kill', ['Sonraki sayfa', '2/8'], kafa('#1 vuran', 'Kill: 5')), mt('08:04', 'Para', ['Sonraki sayfa', '2/8'], kafa('#1 yeni', 'Para: 5M$')), mt('08:05', 'Shard', ['Sonraki sayfa', '2/8'], kafa('#1 yeni', 'Shard: 3.1K Shard'))].join('\n'));
assert.deepEqual(mn, { t: { para: '2026-12-27T08:04:00Z', shard: '2026-12-27T08:05:00Z' }, l: { para: [[1, 'yeni', 'u', '5M$'], [46, '.Bedrock_1', 'u', '468,2K$']], shard: [[1, 'yeni', 'u', '3,1K']] }, adlar: ['vuran'] });
// Sıra farkı: çıkan, inen, yeni giren; yarım gezilmiş eski listede sonda olan yeni sayılmaz, aynı geziş okları silmez
const fe = { t: { para: 'a', bounty: 'a' }, l: { para: [[1, 'x', 'x'], [2, 'y', 'y'], [4, 'z', 'z']], bounty: [[1, 'x', 'x']] } }, fy = { t: { para: 'b', bounty: 'b' }, l: { para: [[1, 'y', 'y'], [2, 'x', 'x'], [3, 'q', 'q'], [4, 'z', 'z'], [5, 'w', 'w']], bounty: [[1, 'x', 'x'], [2, 'w', 'w']] } };
const fark = farklar(fe, fy);
assert.deepEqual(fark, { para: { t: 'a', u: { y: 1, x: -1, q: 0 } }, bounty: { t: 'a', u: { w: 0 } } });
assert.deepEqual(farklar({ ...fy, fark }, fy), fark);
const menu = JSON.parse(fs.readFileSync(new URL('./menu.json', import.meta.url), 'utf8'));
assert(['para', 'shard', 'bounty'].every((k) => !Number.isNaN(Date.parse(menu.t[k])) && menu.l[k].length && menu.l[k].every(([n, ad, id, v]) => n > 0 && ad && id && v)) && menu.adlar.length > 100, 'menü dosyası bozuk');
// Kemik tozu uyarısı: başabaş fiyatından alınınca elde sıfır kalır, toz istemeyen farmda uyarı çıkmaz
const tz = { out: [['a', 100]], cost: [['bone_block', 5], ['bone_meal', 45], ['b', 2]] }, tp = { a: 1, b: 5 }, tk = kemik(tz, tp);
assert.deepEqual([tk.n, tk.sinir, tk.az], [10, 9, true]); assert.equal(kemik({ out: [['a', 1]], cost: [['b', 1]] }, tp), 0); assert.equal(sandik({ out: [['a', 6912], ['b', 54]] }, (i) => (i === 'b' ? 1 : 64)), 3);
// Toz ayarı: kendi üretince (blok 0$) toz masrafı kalkar ama zarar sınırı değişmez, pahalı blokta farm zarara geçer
const eski = { ...PAZAR }; Object.assign(PAZAR, { bone_block: 0, bone_meal: 0 }); assert.deepEqual([net(tz, tp), kemik(tz, tp).sinir, kemik(tz, tp).az], [90, 9, false]);
Object.assign(PAZAR, { bone_block: 10, bone_meal: 10 / 9 }); assert.equal(Math.round(net(tz, tp)), -10); Object.assign(PAZAR, eski);
assert.deepEqual([parca(6987), parca(64), parca(33, 16), parca(3456), parca(5)], ['2 çift sandık, 1 yığın, 11 tane', '1 yığın', '2 yığın, 1 tane', '1 çift sandık', '5 tane']);
assert.deepEqual([shard({ hedef: 1500, hiz: 24, saat: 8 }), shard({ hedef: 1500, elde: 300, hiz: 12, saat: 4 }), shard({ hedef: 1500, elde: 2000, hiz: 12, saat: 5 })], [{ afk: 62.5, gun: 8, ay: 3 }, { afk: 100, gun: 25, ay: 0 }, { afk: 0, gun: 0, ay: 1 }]);
// Şema yalnızca asıl dosyası olan ya da blokları birebir aynı çıkan farmda verilir
for (const [id, u] of Object.entries(SEMA)) assert(DESIGNS.some((d) => d.id === id) && !BIREBIR.includes(id) && new URL(u).protocol === 'https:', id);
for (const id of BIREBIR) assert.equal(coz(new Uint8Array(gunzipSync(fs.readFileSync(new URL(`./3d/m/${id}.bin`, import.meta.url))))).t, 'sema', id);
for (const id of KENDI) assert.equal(coz(new Uint8Array(gunzipSync(fs.readFileSync(new URL(`./3d/m/${id}.bin`, import.meta.url))))).t, 'kendi', id);
for (const id of MOBCAP) assert(DESIGNS.some((d) => d.id === id), id);
for (const [t, id] of BEST) assert(DESIGNS.some((d) => d.id === id), t);
// Oyuncuya göre öneri
const who = (h, placed, broken, mobs, days = 10) => suit({ playtime_seconds: h * 3600, blocks_placed: placed, blocks_broken: broken, mobs_killed: mobs, first_seen_at: '2026-12-01T00:00:00Z', last_seen_at: new Date(Date.UTC(2026, 11, 1 + days)).toISOString() }, P);
const yeni = who(2, 100, 400, 20), usta = who(300, 2e5, 1e5, 9000), sakin = who(50, 1500, 1000, 100), sifir = who(0, 0, 0, 0, 0);
assert.deepEqual([yeni.level, usta.level, sakin.level, sifir.level], [0, 3, 1, 0]);
for (const s of [yeni, usta, sakin, sifir]) { assert.equal(s.best.length, 6); assert(s.best.every((d) => net(d, P) > 0 && d.zor <= s.level + 1)); }
assert(sakin.likes.sakin && !usta.likes.sakin && !yeni.likes.sakin);
assert(sakin.best.every((d, i) => (i < 3 ? d.tip === 'oto' : d.tip !== 'el')) && who(60, 3000, 5000, 9000).best.filter((d) => d.kat === 'Yaratık').length > 1 && who(60, 4000, 4e4, 1500).best.some((d) => d.kat === 'Taş ve maden')); // tarz sonucu değiştirir
// Sayfanın her iç bağlantısı ve $('…') çağrısı var olan bir yeri göstermeli
const page = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
for (const [, id] of [...page.matchAll(/href="#([\w-]+)"/g), ...page.matchAll(/\$\('([\w-]+)'\)/g)]) assert(ids.includes(id), `#${id} sayfada yok`);
// Sekme bağlantısı bölümün kendisini göstermeli, yoksa sekme boş açılır
for (const [, l] of page.matchAll(/class="subnav">(.*?)<\/p>/g)) for (const [, id] of l.matchAll(/#(\w+)/g)) assert(page.includes(`<section id="${id}"`), `${id} sekmesi bölüm değil`);
if (process.argv.includes('--net')) {
  const urls = DESIGNS.flatMap(({ v, r }) => [...v.map((x) => ['https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=' + x[0], x[2]]), ...r.map((x) => [x[1]])]).concat(Object.values(SEMA).map((u) => [u]));
  // 401: video var ama gömmeye kapalı. Forumlar betiklere 403 döner, onları tarayıcıda aç
  await Promise.all(urls.map(async ([u, ch]) => { const r = await fetch(u); const a = ch && r.ok ? (await r.json()).author_name : ch; if ((!r.ok && r.status !== 401) || a !== ch) console.log(r.status, u, a ?? ''); }));
}
console.log('tamam');
