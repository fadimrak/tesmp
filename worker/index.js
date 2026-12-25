// tesmp.net oyuncu sayfasındaki profili JSON olarak verir: GET /<oyuncu adı>
// Aracı gerekli çünkü tesmp.net başka sitelerden okunmaya (CORS) izin vermiyor.
// Yalnızca robots.txt'nin izin verdiği /oyuncu/ sayfası okunur, /api/ kullanılmaz.
const ORIGIN = /^(https:\/\/tesmp\.fadimrak\.xyz|http:\/\/localhost:\d+)$/;

export function parse(html) {
  const m = html.match(/data-url="\/api\/v1\/players\/[^"]*"[^>]*>(.*?)<\/script>/s);
  const p = m && JSON.parse(JSON.parse(m[1]).body).profile;
  if (!p?.uuid || !Number.isFinite(p.kills)) throw new Error('sayfa biçimi değişmiş');
  return p;
}

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') ?? '';
    const send = (status, body) => Response.json(body, {
      status,
      headers: { Vary: 'Origin', 'Cache-Control': status === 200 ? 'public, max-age=60' : 'no-store', ...(ORIGIN.test(origin) && { 'Access-Control-Allow-Origin': origin }) },
    });
    if (req.method !== 'GET') return send(405, { error: 'method' });
    const name = new URL(req.url).pathname.slice(1);
    if (!/^\w{2,16}$/.test(name)) return send(400, { error: 'name' });
    try {
      // Kaynak dakikada bir yenileniyor, daha sık sormanın anlamı yok
      const r = await fetch(`https://tesmp.net/oyuncu/${name}`, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, 404: 60, '500-599': 0 } }, signal: AbortSignal.timeout(10000) });
      if (r.status === 404) return send(404, { error: 'notfound' });
      if (!r.ok) throw new Error(`tesmp.net ${r.status}`);
      return send(200, parse(await r.text()));
    } catch (e) {
      console.error(e);
      return send(502, { error: 'upstream' });
    }
  },
};
