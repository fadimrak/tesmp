// oyuncular.txt'deki oyuncuların açık profillerini okur, siralama.json'a yazar. Çalıştır: node siralama.mjs
// tesmp.net toplu liste vermiyor: adlar oyundaki /leaderboard'dan elle eklenir, sıra numarası profildeki sunucu sırasıdır.
import fs from 'node:fs';
import { parse } from './worker/index.js';
const yol = (f) => new URL('./' + f, import.meta.url);

export const ALAN = { playtime: 'playtime_seconds', kills: 'kills', deaths: 'deaths', 'mobs-killed': 'mobs_killed', 'blocks-broken': 'blocks_broken', 'blocks-placed': 'blocks_placed' };
/** Profil → { ad, uuid, takim, s: { alan: [sunucu sırası, değer] } } */
export const satir = (p) => ({ ad: p.name, uuid: p.uuid, takim: p.team ?? undefined, s: Object.fromEntries(Object.entries(ALAN).filter(([k]) => p.places?.[k]).map(([k, f]) => [k, [p.places[k], p[f]]])) });

if (process.argv[1]?.endsWith('siralama.mjs')) {
  const adlar = [...new Set(fs.readFileSync(yol('oyuncular.txt'), 'utf8').split(/\s+/).filter(Boolean))], kuyruk = [...adlar], l = [], toplam = {};
  await Promise.all([1, 2, 3].map(async () => { // aynı anda en çok üç istek
    for (let ad; (ad = kuyruk.shift());) try {
      const r = await fetch('https://tesmp.net/oyuncu/' + encodeURIComponent(ad), { signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error(r.status);
      const p = parse(await r.text()); l.push(satir(p)); Object.assign(toplam, p.ranked);
    } catch (e) { console.warn(ad, e.message); }
  }));
  if (l.length < adlar.length / 2) throw new Error(`${adlar.length} oyuncudan yalnızca ${l.length} tanesi alındı, eski sıralama kalıyor`);
  l.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  fs.writeFileSync(yol('siralama.json'), JSON.stringify({ t: new Date().toISOString(), toplam, l }));
  console.log(l.length, 'oyuncu');
}
