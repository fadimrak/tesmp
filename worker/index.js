// tesmp.net oyuncu sayfasındaki profili JSON olarak verir: GET /<oyuncu adı>
// Aracı gerekli çünkü tesmp.net başka sitelerden okunmaya (CORS) izin vermiyor.
// Sunucuda herhangi bir sıralamada ilk 100'e giren aranınca adı saklanır, GET /ilk-100 bu adları verir (siralama.mjs okur).
// Yalnızca robots.txt'nin izin verdiği /oyuncu/ sayfası okunur, /api/ kullanılmaz.
const ORIGIN = /^(https:\/\/tesmp\.fadimrak\.xyz|http:\/\/localhost:\d+)$/;

export function parse(html) {
  const m = html.match(/data-url="\/api\/v1\/players\/[^"]*"[^>]*>(.*?)<\/script>/s);
  const p = m && JSON.parse(JSON.parse(m[1]).body).profile;
  if (!p?.uuid || !Number.isFinite(p.kills)) throw new Error('sayfa biçimi değişmiş');
  return p;
}

export const ilk100 = (p) => Object.values(p.places ?? {}).some((n) => n > 0 && n <= 100);

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') ?? '';
    const send = (status, body) => Response.json(body, {
      status,
      headers: { Vary: 'Origin', 'Cache-Control': status === 200 ? 'public, max-age=60' : 'no-store', ...(ORIGIN.test(origin) && { 'Access-Control-Allow-Origin': origin }) },
    });
    if (req.method !== 'GET') return send(405, { error: 'method' });
    const name = new URL(req.url).pathname.slice(1);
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
