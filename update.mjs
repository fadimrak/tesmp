// Fiyatları tesmp.net'ten çeker, değişeni history'ye yazar, craft/takas fırsatlarını yeniden hesaplar.
// Çalıştır: node update.mjs   (Node 20+, bağımlılık yok)
import fs from 'node:fs';
import assert from 'node:assert';

const SITE = 'https://tesmp.net';
const MC = 'https://raw.githubusercontent.com/misode/mcmeta';
const OUT = new URL('./data.json', import.meta.url);

const get = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};
const json = async (url) => JSON.parse(await get(url));
const bare = (s) => s.replace('minecraft:', '');

// Fiyat listesi bir JS parçasının içine gömülü, adı her yayında değişiyor: sayfadan başlayıp parçaları geziyoruz.
async function fetchItems() {
  const refs = (t) => [...t.matchAll(/(?:chunks|nodes|entry)\/[\w.-]+\.js|(?<=["'`]\.\/)[\w.-]+\.js/g)]
    .map((m) => (m[0].includes('/') ? m[0] : 'chunks/' + m[0]));
  const queue = refs(await get(SITE + '/blog/satis-fiyatlari'));
  const seen = new Set();
  while (queue.length && seen.size < 200) {
    const p = queue.shift();
    if (seen.has(p)) continue;
    seen.add(p);
    const t = await get(`${SITE}/_app/immutable/${p}`).catch(() => '');
    const m = t.match(/JSON\.parse\('(\[\[0,".*?)'\)/s);
    if (m) return JSON.parse(m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\'));
    queue.push(...refs(t));
  }
  throw new Error('Fiyat listesi bulunamadı, site yapısı değişmiş olabilir');
}

// Türkçede aynı adı taşıyan iki eşyadan pahalı olanı
const PRICIER = new Set(['beacon', 'bricks', 'nether_bricks', 'resin_bricks']);

function mapIds(items, ids, tr) {
  const byName = {};
  for (const [, name, price] of items) (byName[name] ??= []).push(price);
  const P = {}, names = {};
  for (const id of ids) {
    const name = tr[`item.minecraft.${id}`] ?? tr[`block.minecraft.${id}`];
    const l = byName[name];
    if (!l) continue;
    P[id] = PRICIER.has(id) ? Math.max(...l) : Math.min(...l);
    names[id] = name;
  }
  return { P, names };
}

function findCrafts(recipes, tags, P) {
  const tag = (t) => (tags[bare(t.replace('#', ''))]?.values ?? [])
    .flatMap((v) => { v = v.id ?? v; return v[0] === '#' ? tag(v) : [bare(v)]; });
  const cheapest = (x) => [x].flat()
    .flatMap((v) => { v = v.item ?? (v.tag ? '#' + v.tag : v); return v[0] === '#' ? tag(v) : [bare(v)]; })
    .filter((i) => P[i] != null).sort((a, b) => P[a] - P[b])[0];
  const out = [];
  for (const r of Object.values(recipes)) {
    const type = bare(r.type);
    let ing;
    if (type === 'crafting_shaped') ing = [...r.pattern.join('').replaceAll(' ', '')].map((c) => r.key[c]);
    else if (type === 'crafting_shapeless') ing = r.ingredients;
    else if (type === 'smelting' || type === 'stonecutting') ing = [r.ingredient];
    else continue;
    const id = bare(String(r.result?.id ?? r.result)), n = r.result?.count ?? 1;
    const ids = ing.map(cheapest);
    if (P[id] == null || ids.some((i) => !i)) continue;
    const cost = ids.reduce((a, i) => a + P[i], 0), val = P[id] * n;
    if (val - cost < 0.04) continue;
    const count = {};
    for (const i of ids) count[i] = (count[i] ?? 0) + 1;
    out.push({ t: type === 'smelting' ? 'Fırın' : type === 'stonecutting' ? 'Taş kesici' : 'Craft', in: Object.entries(count), out: [id, n], cost, val });
  }
  return out.sort((a, b) => b.val - b.cost - (a.val - a.cost));
}

function findTrades(trades, P) {
  const out = [], seen = new Set();
  for (const [key, t] of Object.entries(trades)) {
    const g = t.gives, w = t.wants;
    if (!g || !w || t.given_item_modifier && /enchant/.test(JSON.stringify(t.given_item_modifier))) continue; // büyülülerin fiyatı rastgele artıyor
    const n = (x) => (typeof x.count === 'number' ? x.count : 1);
    const a = t.additional_wants, gid = bare(g.id), wid = bare(w.id);
    if ([gid, wid, a && bare(a.id)].some((i) => i && P[i] == null)) continue;
    const extra = a ? P[bare(a.id)] * n(a) : 0;
    const trader = key.split('/')[0];
    // İyileştirilmiş köylünün kalıcı itibarı 100 puan: indirim = 100 x çarpan, en az 1 adet
    const cured = trader === 'wandering_trader' ? n(w) : Math.max(1, n(w) - Math.floor(100 * (t.reputation_discount ?? 0)));
    const val = P[gid] * n(g), cost = P[wid] * n(w) + extra, cCost = P[wid] * cured + extra;
    if (val - cCost < 0.5) continue;
    const sig = [trader, cost, val, n(w)].join();
    if (seen.has(sig)) continue; // 16 renk boya, 9 çeşit tekne tek satır
    seen.add(sig);
    out.push({ v: trader, lv: +key.split('/')[1] || 0, in: [wid, n(w)], add: a ? [bare(a.id), n(a)] : null, out: [gid, n(g)], cured, cost, cCost, val, max: t.max_uses ?? null });
  }
  return out.sort((a, b) => b.val - b.cCost - (a.val - a.cCost));
}

const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
const items = await fetchItems();
assert(items.length > 1000, 'liste şüpheli derecede kısa, eski veri korunuyor');
assert(items.every((i) => typeof i[1] === 'string' && i[2] >= 0), 'fiyat biçimi değişmiş, eski veri korunuyor');

const list = items.map(([, name, price, stack]) => [name, price, stack]);
if (old && !process.argv.includes('--force') && JSON.stringify(old.list) === JSON.stringify(list)) {
  console.log('Fiyatlar aynı.');
  process.exit(0);
}

const [reg, tr, recipes, tags, trades, ver] = await Promise.all([
  json(`${MC}/summary/registries/data.min.json`),
  json(`${MC}/assets/assets/minecraft/lang/tr_tr.json`),
  json(`${MC}/summary/data/recipe/data.min.json`),
  json(`${MC}/summary/data/tag/item/data.min.json`),
  json(`${MC}/summary/data/villager_trade/data.min.json`),
  json(`${MC}/summary/version.json`),
]);
const { P, names } = mapIds(items, reg.item, tr);
assert(P.beacon > P.lantern && P.diamond > 0 && P.emerald > 0, 'eşya eşleştirmesi bozuk');

const today = new Date().toISOString().slice(0, 10);
const history = old?.history ?? [
  // 21 Aralık 2026 güncelleme notundan
  { d: '2026-12-21', name: 'Reçine Yığını', from: 1, to: 0.75 },
  { d: '2026-12-21', name: 'Reçine Bloğu', from: 9, to: 6.75 },
];
if (old) {
  const key = (l) => { const c = {}; return new Map(l.map(([n, p]) => [`${n}#${(c[n] = (c[n] ?? 0) + 1)}`, p])); };
  const was = key(old.list);
  for (const [k, p] of key(list)) if (was.has(k) && was.get(k) !== p) history.unshift({ d: today, name: k.split('#')[0], from: was.get(k), to: p });
}
const crafts = findCrafts(recipes, tags, P), villager = findTrades(trades, P);
fs.writeFileSync(OUT, JSON.stringify({ updated: today, mc: ver.id, list, P, names, crafts, trades: villager, history: history.slice(0, 500) }));
console.log(`${list.length} fiyat, ${crafts.length} craft, ${villager.length} takas yazıldı.`);
