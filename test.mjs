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
console.log('tamam');
