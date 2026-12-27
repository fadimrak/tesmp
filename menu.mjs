// Modun (mod/) /leaderboard gezilirken yazdığı siralama.jsonl dosyasını menu.json'a çevirir. Çalıştır: node menu.mjs [dosya]
// Para, Shard ve Bounty profillerde yok, yalnızca buradan gelir. Öteki listelerden sadece adlar alınır, sayılarını siralama.mjs yeniler.
import fs from 'node:fs';

const LISTE = { Para: 'para', Shard: 'shard', 'Toplanan Bounty': 'bounty' };
const no = (s) => +s.replace(/\D/g, '');

export function cevir(metin) {
  const sayfa = new Map(), l = {}, adlar = new Set(), t = {}, son = {};
  for (const o of metin.split('\n').filter(Boolean).map((s) => JSON.parse(s))) {
    const git = (ad) => o.esya.find((e) => e.ad === ad)?.yazi.join(' ').match(/(\d+)\/\d+/)?.[1];
    const n = git('Sonraki sayfa') ? git('Sonraki sayfa') - 1 : +(git('Önceki sayfa') ?? 0) + 1;
    sayfa.delete(o.liste + n); sayfa.set(o.liste + n, o); // aynı sayfanın son hâli kalır, sıra zamana göre
  }
  for (const { liste, t } of sayfa.values()) if (!(son[liste] > t)) son[liste] = t;
  const kisi = {};
  for (const o of sayfa.values()) for (const e of o.esya) {
    const m = e.uuid && e.ad.match(/^#([\d.,]+) (\.?\w{2,16})$/); if (!m) continue;
    const k = LISTE[o.liste]; if (!k) { adlar.add(m[2]); continue; }
    if (Date.parse(son[o.liste]) - Date.parse(o.t) > 36e5) continue; // önceki gezişten kalan sayfa yeni sıralarla karışmasın
    t[k] = son[o.liste];
    // 468.2K$ → 468,2K$   3.1K Shard → 3,1K   (kişi iki sayfada görünürse yeni olan geçerli)
    (kisi[k] ??= new Map()).set(m[2], [no(m[1]), m[2], e.uuid, e.yazi[0].split(': ')[1].replace(' Shard', '').replace(/[.,]/g, (c) => (c === '.' ? ',' : '.'))]);
  }
  for (const k in kisi) l[k] = [...kisi[k].values()].filter((r) => r[0] <= 100).sort((a, b) => a[0] - b[0]);
  return { t, l, adlar: [...adlar].sort() };
}

if (process.argv[1]?.endsWith('menu.mjs')) {
  const s = cevir(fs.readFileSync(process.argv[2] ?? process.env.APPDATA + '/ModrinthApp/profiles/mp/siralama.jsonl', 'utf8'));
  if (Object.keys(s.l).length !== 3) throw new Error('Para, Shard ve Bounty listelerinin üçü de gezilmeli');
  fs.writeFileSync(new URL('./menu.json', import.meta.url), JSON.stringify(s));
  console.log(Object.entries(s.l).map(([k, v]) => `${k} ${v.length}`).join(', '), '·', s.adlar.length, 'ad ·', JSON.stringify(s.t));
}
