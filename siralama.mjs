// Bilinen oyuncuların açık profillerini okur, siralama.json'a yazar. Çalıştır: node siralama.mjs
// tesmp.net toplu liste vermiyor. Adlar üç yerden gelir: oyuncular.txt, sitede aranıp ilk 100'de çıkanlar (worker/), tesmp.net ana sayfasındaki son alışverişler.
// Sıra numarası profildeki sunucu sırasıdır, yani liste eksik olsa da numara doğrudur.
import fs from 'node:fs';
import { parse } from './worker/index.js';
const yol = (f) => new URL('./' + f, import.meta.url);

export const ALAN = { playtime: 'playtime_seconds', kills: 'kills', deaths: 'deaths', kdr: 'kdr', 'mobs-killed': 'mobs_killed', 'blocks-broken': 'blocks_broken', 'blocks-placed': 'blocks_placed' };
/** Profil → { ad, uuid, takim, s: { alan: [sunucu sırası, değer] } } */
export const satir = (p) => ({ ad: p.name, uuid: p.uuid, takim: p.team ?? undefined, s: Object.fromEntries(Object.entries(ALAN).filter(([k]) => p.places?.[k]).map(([k, f]) => [k, [p.places[k], p[f]]])) });

if (process.argv[1]?.endsWith('siralama.mjs')) {
  const ARACI = 'https://tesmp-oyuncu.fadimrak.workers.dev/', al = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); return r; };
  const bos = (ne) => (e) => { console.warn(ne, e.message); return []; }; // yan kaynak düşerse kalan adlarla devam
  // Ana sayfadakiler aracıdan sorulur: ilk 100'de olanı o saklar, olmayan listeye girmez
  const yeni = await al('https://tesmp.net/').then((r) => r.text()).then((t) => [...new Set([...t.matchAll(/\/kafa\/(\.?\w{2,16})\//g)].map((m) => m[1]))]).catch(bos('ana sayfa'));
  for (const ad of yeni) await al(ARACI + ad).catch(bos(ad));
  const bulunan = await al(ARACI + 'ilk-100').then((r) => r.json()).catch(bos('ilk-100'));
  const adlar = [...new Set([...fs.readFileSync(yol('oyuncular.txt'), 'utf8').split(/\s+/).filter(Boolean), ...bulunan])], kuyruk = [...adlar], l = [], toplam = {};
  // tesmp.net dakikada 60 dolayında istekten sonra 429 veriyor: tek tek, dakikada en çok 50
  // ponytail: süre ad sayısıyla uzar (600 ad 12 dakika), uzarsa ilk 100'den düşenleri seyrek sor
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let ad, dur; (ad = kuyruk.shift()); await bekle(1200)) {
    try {
      const p = parse(await (await al('https://tesmp.net/oyuncu/' + encodeURIComponent(ad))).text()); l.push(satir(p)); Object.assign(toplam, p.ranked);
      dur = 0;
    } catch (e) {
      if (e.message === '429' && !dur) { dur = 1; kuyruk.unshift(ad); await bekle(60000); } else console.warn(ad, e.message);
    }
  }
  if (l.length < adlar.length / 2) throw new Error(`${adlar.length} oyuncudan yalnızca ${l.length} tanesi alındı, eski sıralama kalıyor`);
  l.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  fs.writeFileSync(yol('siralama.json'), JSON.stringify({ t: new Date().toISOString(), toplam, l }));
  console.log(l.length, 'oyuncu');
}
