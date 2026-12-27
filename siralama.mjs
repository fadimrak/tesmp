// Bilinen oyuncuların açık profillerini okur, siralama.json'a yazar. Çalıştır: node siralama.mjs
// tesmp.net toplu liste vermiyor. Adlar şuralardan gelir: oyuncular.txt, oyundaki menü (menu.json), sitede aranıp ilk 100'de çıkanlar (worker/), tesmp.net ana sayfasındaki son alışverişler.
// Sıra numarası profildeki sunucu sırasıdır, yani liste eksik olsa da numara doğrudur.
import fs from 'node:fs';
import { parse } from './worker/index.js';
const yol = (f) => new URL('./' + f, import.meta.url);

export const ALAN = { playtime: 'playtime_seconds', kills: 'kills', deaths: 'deaths', kdr: 'kdr', 'mobs-killed': 'mobs_killed', 'blocks-broken': 'blocks_broken', 'blocks-placed': 'blocks_placed' };
/** Profil → { ad, uuid, takim, s: { alan: [sunucu sırası, değer] } }, yalnızca ilk 100'de olduğu alanlar */
export const satir = (p) => ({ ad: p.name, uuid: p.uuid, takim: p.team ?? undefined, s: Object.fromEntries(Object.entries(ALAN).filter(([k]) => p.places?.[k] <= 100).map(([k, f]) => [k, [p.places[k], p[f]]])) });

if (process.argv[1]?.endsWith('siralama.mjs')) {
  const ARACI = 'https://tesmp-oyuncu.fadimrak.workers.dev/', al = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); return r; };
  // Yayında: sitedeki sıralama depodakinden yeniyse ondan devam et. Kod gönderilince baştan çekme, onu 3 saatlik görev yapar
  if (process.env.CI) {
    const y = await al('https://tesmp.fadimrak.xyz/siralama.json').then((r) => r.json()).catch(() => null);
    if (y?.t > JSON.parse(fs.readFileSync(yol('siralama.json'), 'utf8')).t) fs.writeFileSync(yol('siralama.json'), JSON.stringify(y));
    if (process.env.GITHUB_EVENT_NAME === 'push') process.exit();
  }
  const bos = (ne) => (e) => { console.warn(ne, e.message); return []; }; // yan kaynak düşerse kalan adlarla devam
  // Ana sayfadakiler aracıdan sorulur: ilk 100'de olanı o saklar, olmayan listeye girmez
  const yeni = await al('https://tesmp.net/').then((r) => r.text()).then((t) => [...new Set([...t.matchAll(/\/kafa\/(\.?\w{2,16})\//g)].map((m) => m[1]))]).catch(bos('ana sayfa'));
  for (const ad of yeni) await al(ARACI + ad).catch(bos(ad));
  const bulunan = await al(ARACI + 'ilk-100').then((r) => r.json()).catch(bos('ilk-100'));
  const adlar = [...new Set([...fs.readFileSync(yol('oyuncular.txt'), 'utf8').split(/\s+/).filter(Boolean), ...JSON.parse(fs.readFileSync(yol('menu.json'), 'utf8')).adlar, ...bulunan])], kuyruk = [...adlar], l = [], toplam = {};
  // tesmp.net dakikada 60 dolayında istekten sonra 429 veriyor: tek tek, dakikada en çok 50
  // ponytail: süre ad sayısıyla uzar (650 ad 15 dakika), uzarsa ilk 100'den düşenleri seyrek sor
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
  const ilk = l.filter((p) => Object.keys(p.s).length).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  fs.writeFileSync(yol('siralama.json'), JSON.stringify({ t: new Date().toISOString(), toplam, l: ilk }));
  console.log(l.length, 'oyuncu,', ilk.length, 'tanesi ilk 100\'de');
}
