// Açık modeli Litematica dosyasına çevirir (gzip'li NBT). Yalnızca bloklar yazılır, sandık içi ve varlık yok
const bayt = (n, u = 4) => Uint8Array.from({ length: u }, (_, i) => n / 256 ** (u - 1 - i) & 255), utf = new TextEncoder();
const yazi = (s) => { const b = utf.encode(s); return [bayt(b.length, 2), b]; };
// Her değer [etiket türü, bayt parçaları]
const I = (n) => [3, [bayt(n)]], L = (n) => [4, [bayt(n, 8)]], S = (s) => [8, yazi(s)], V = (x, y, z) => C({ x: I(x), y: I(y), z: I(z) });
const C = (o) => [10, [...Object.entries(o).flatMap(([k, [t, v]]) => [bayt(t, 1), ...yazi(k), ...v]), bayt(0, 1)]];
const K = (l) => [9, [bayt(10, 1), bayt(l.length), ...l.flatMap((c) => c[1])]];

const durum = (s) => {
  const [, ad, q] = s.match(/^(\w+)(?:\[(.*)\])?$/), P = q ? q.split(',').map((e) => e.split('=')) : [];
  if (ad.endsWith('_leaves')) P.push(['persistent', 'true']); // yoksa yapıştırılınca dökülür
  if (/^(sea_pickle|conduit|\w+_coral(_\w*fan)?)$/.test(ad) && !P.some(([k]) => k === 'waterlogged')) P.push(['waterlogged', 'false']); // oyunda bunlar yazılmazsa sulu sayılır
  return C({ Name: S('minecraft:' + (ad === 'chain' ? 'iron_chain' : ad)), ...(P.length && { Properties: C(Object.fromEntries(P.map(([k, v]) => [k, S(v)]))) }) });
};

export function litematic({ b: [w, h, d], p, h: H, y }, ad, not) {
  const n = w * h * d, bit = Math.max(2, 32 - Math.clz32(p.length)), B = new Uint8Array(Math.ceil(n * bit / 64) * 8), t = L(Date.now()); let dolu = 0;
  // Sıra numaraları 64 bitlik kutulara en düşük bitten başlayarak dizilir, ^7 kutudaki baytı büyük uçlu sıraya koyar
  // ponytail: bir numara en çok iki bayta taşar, palet 511 bloğu geçerse üçüncü bayt gerekir (en büyüğü şimdi 157)
  H.forEach((v, i) => { if (!v) return; dolu++; const k = i * bit, j = k >> 3; v <<= k & 7; B[j ^ 7] |= v; B[j + 1 ^ 7] |= v >> 8; });
  return new Blob([bayt(10, 1), ...yazi(''), ...C({
    MinecraftDataVersion: I(4903), Version: I(7), SubVersion: I(1),
    Metadata: C({ Name: S(ad), Author: S(y || 'tesmp.fadimrak.xyz'), Description: S(not), EnclosingSize: V(w, h, d), RegionCount: I(1), TimeCreated: t, TimeModified: t, TotalBlocks: I(dolu), TotalVolume: I(n) }),
    Regions: C({ [ad]: C({ Position: V(0, 0, 0), Size: V(w, h, d), BlockStatePalette: K(['air', ...p].map(durum)), BlockStates: [12, [bayt(B.length / 8), B]], Entities: K([]), TileEntities: K([]), PendingBlockTicks: K([]), PendingFluidTicks: K([]) }) }),
  })[1]]);
}

export async function indir(m, id, ad, not) {
  const a = document.createElement('a'); a.download = id + '.litematic';
  a.href = URL.createObjectURL(await new Response(litematic(m, ad, not).stream().pipeThrough(new CompressionStream('gzip'))).blob());
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
