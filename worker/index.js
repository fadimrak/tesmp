// tesmp.net oyuncu sayfasındaki profili JSON olarak verir: GET /<oyuncu adı>
// Aracı gerekli çünkü tesmp.net başka sitelerden okunmaya (CORS) izin vermiyor.
// Sunucuda herhangi bir sıralamada ilk 100'e giren aranınca adı saklanır, GET /ilk-100 bu adları verir (siralama.mjs okur).
// Farm yorumları da burada durur: GET ve POST /yorum/<farm>, DELETE /yorum/<yorum no>. Ziyaretçinin IP adresi saklanmaz.
// Yalnızca robots.txt'nin izin verdiği /oyuncu/ sayfası okunur, /api/ kullanılmaz.
const ORIGIN = /^(https:\/\/tesmp\.fadimrak\.xyz|http:\/\/localhost:\d+)$/;

export function parse(html) {
  const m = html.match(/data-url="\/api\/v1\/players\/[^"]*"[^>]*>(.*?)<\/script>/s);
  const p = m && JSON.parse(JSON.parse(m[1]).body).profile;
  if (!p?.uuid || !Number.isFinite(p.kills)) throw new Error('sayfa biçimi değişmiş');
  return p;
}

export const ilk100 = (p) => Object.values(p.places ?? {}).some((n) => n > 0 && n <= 100);

// Yorumlar giriş istemeden yayınlanır, bu yüzden bağlantı ve ağır küfür baştan reddedilir. Gerisini yönetici siler
const LINK = /https?:|www\.|discord\s*\.\s*gg|discord\.com|t\.me\//i;
const KUFUR = /(?<!\p{L})(amk|amq|aq|oç|amına\p{L}*|amina ?ko\p{L}*|ananı|sik(eyim|erim|iyim|ik|im|tir\p{L}*|tim\p{L}*|iş\p{L}*)|orospu\p{L}*|piç\p{L}*|yarra[kğ]\p{L}*|götver\p{L}*|götünü?|ibne\p{L}*|kahpe\p{L}*|puşt\p{L}*|gavat\p{L}*|pezevenk\p{L}*)(?!\p{L})/iu;
export function temizle({ ad, metin, site } = {}) {
  ad = String(ad ?? '').trim(); metin = String(metin ?? '').replace(/[^\P{C}\n]/gu, '').replace(/\n{3,}/g, '\n\n').trim();
  if (site) return { hata: 'Yorum gönderilemedi.' }; // gizli alanı yalnızca botlar doldurur
  if (!/^\.?\w{2,16}$/.test(ad)) return { hata: 'Oyuncu adını oyundaki gibi yaz.' };
  if (metin.length < 3 || metin.length > 400) return { hata: 'Yorum 3 ile 400 harf arasında olmalı.' };
  if (LINK.test(metin)) return { hata: 'Yorumda bağlantı paylaşılamaz.' };
  if (KUFUR.test(ad.replaceAll('_', ' ')) || KUFUR.test(metin.toLocaleLowerCase('tr'))) return { hata: 'Küfürlü yorum yayınlanmaz.' };
  return { ad, metin };
}

let tablo;
const kur = (db) => tablo ??= db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS yorum (id INTEGER PRIMARY KEY AUTOINCREMENT, farm TEXT NOT NULL, ad TEXT NOT NULL, metin TEXT NOT NULL, t INTEGER NOT NULL, anahtar TEXT NOT NULL)'),
  db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS yorum_tek ON yorum (farm, ad, metin)'), // aynı yorum iki kez girmesin
]).catch((e) => { tablo = null; throw e; });

async function yorum(req, env, yol, izinli) {
  const db = env.YORUM, m = req.method; await kur(db);
  if (m === 'GET') return [200, (await db.prepare('SELECT id, ad, metin, t FROM yorum WHERE farm = ? ORDER BY id DESC LIMIT 50').bind(yol).all()).results];
  if (!izinli) return [403, { error: 'origin' }];
  if (m === 'DELETE') { // yazan kendi anahtarıyla, yönetici şifreyle siler
    const a = req.headers.get('X-Anahtar') ?? '', yonetici = a.length >= 12 && a === env.YONETICI;
    const { meta } = await db.prepare('DELETE FROM yorum WHERE id = ? AND (anahtar = ? OR ?)').bind(+yol, a, +yonetici).run();
    return meta.changes ? [200, {}] : [403, { hata: 'Bu yorumu silemezsin.' }];
  }
  const govde = await req.text(); let v;
  try { v = govde.length < 4000 && JSON.parse(govde); } catch {}
  const { hata, ad, metin } = temizle(v || {}); if (hata) return [400, { hata }];
  if (!(await env.HIZ.limit({ key: req.headers.get('CF-Connecting-IP') ?? '' })).success) return [429, { hata: 'Çok hızlı yazıyorsun, bir dakika sonra tekrar dene.' }];
  const t = Date.now(), anahtar = crypto.randomUUID();
  const id = await db.prepare('INSERT OR IGNORE INTO yorum (farm, ad, metin, t, anahtar) VALUES (?, ?, ?, ?, ?) RETURNING id').bind(yol, ad, metin, t, anahtar).first('id');
  return id ? [200, { id, ad, metin, t, anahtar }] : [409, { hata: 'Bu yorumu zaten yazmışsın.' }];
}

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') ?? '';
    const send = (status, body, onbellek = status === 200 && 'public, max-age=60') => Response.json(body, {
      status,
      headers: { Vary: 'Origin', 'Cache-Control': onbellek || 'no-store', ...(ORIGIN.test(origin) && { 'Access-Control-Allow-Origin': origin }) },
    });
    const name = new URL(req.url).pathname.slice(1), [, yol] = name.match(/^yorum\/([a-z0-9-]{1,40})$/) ?? [];
    if (yol && req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, X-Anahtar', 'Access-Control-Max-Age': '86400', ...(ORIGIN.test(origin) && { 'Access-Control-Allow-Origin': origin }) } });
    if (yol && ['GET', 'POST', 'DELETE'].includes(req.method)) try { return send(...await yorum(req, env, yol, ORIGIN.test(origin)), 'no-store'); } catch (e) { console.error(e); return send(502, { error: 'yorum' }); }
    if (req.method !== 'GET') return send(405, { error: 'method' });
    // ponytail: list() tek seferde en çok 1000 ad verir, liste oraya yaklaşırsa cursor ekle
    if (name === 'ilk-100') return send(200, (await env.ADLAR.list()).keys.map((k) => k.name));
    if (!/^\.?\w{2,16}$/.test(name)) // Bedrock adları noktayla başlar
      return send(400, { error: 'name' });
    try {
      // Kaynak dakikada bir yenileniyor, daha sık sormanın anlamı yok
      const r = await fetch(`https://tesmp.net/oyuncu/${name}`, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, 404: 60, '500-599': 0 } }, signal: AbortSignal.timeout(10000) });
      if (r.status === 404) return send(404, { error: 'notfound' });
      if (!r.ok) throw new Error(`tesmp.net ${r.status}`);
      const p = parse(await r.text());
      if (ilk100(p)) ctx.waitUntil(env.ADLAR.get(p.name).then((v) => v ?? env.ADLAR.put(p.name, '1')).catch(console.error)); // kayıt hatası kartı bozmasın
      return send(200, p);
    } catch (e) {
      console.error(e);
      return send(502, { error: 'upstream' });
    }
  },
};
