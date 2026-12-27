// Görsel efektler. Site bu dosya olmadan da çalışır.
// calm: sistemde hareket azaltma açıksa animasyonlar yine oynar; yalnızca baş döndürenler (fare paralaksı, ekran sarsıntısı, kayarak gitme) kapanır.
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let calm = mq.matches;
const root = document.documentElement;
const sync = () => { calm = mq.matches; root.classList.toggle('calm', calm); };
mq.addEventListener('change', sync); sync();
const rnd = (a, b) => a + Math.random() * (b - a);

// ---- 8x8 piksel ikonlar ----
const PAL = { k: '#17151c', w: '#ffffff', g: '#c4c4c4', d: '#777b82', o: '#ff8a2b', O: '#b9501a', y: '#ffd84a', Y: '#c98f1e', r: '#e8503f', e: '#3fe06f', E: '#178a43', b: '#58f0dd', B: '#1d9c95', n: '#a06a3c', N: '#613d22', p: '#b06bea', P: '#3b2557', s: '#efe3c6', S: '#c9b88f' };
const ART = {
  crown: '........y..yy..yyy.yy.yyyyyyyyyyyryybyryyyyyyyyyYYYYYYYY........',
  star: '...ww......ww....wwyyww.wwyyyyww.wwyyww...wyyw...ww..ww..w....w.',
  elytra: '.p....p.ppp..ppppPp..pPppPppppPppPp..pPp.pp..pp..p....p.........',
  block: 'PPPPPPPPPkPPpPPkPPPkPPPPPpPPPPkPPPPPkPPPPkPPPPpPPPpPkPPPPPPPPPPP',
  shulker: '.pppppp.pppppppppPPPPPPpp.yyyy.ppPPPPPPppppppppppppppppp.pppppp.',
  helmet: '.gggggg.ggggggggggggggggggdggdgggg.gg.ggg..gg..gg......gg......g',
  potato: '..........yyyy...yyYyyy.yyyyyyYyyYyyyyyyyyyyYyyy.yyyyyy...yyyy..',
  wheat: '..y..y...yYy.yY..Yy.yYy...yYyy.....yYy.....EyE.....EE......E....',
  egg: '...ss....sswss...swssSs.sssssssssSssssss.sssssSs.ssssss...ssss..',
  crystal: '...pp.....pwwp...pwppwp.pwprrpwppwprrpwp.pwppwp...pwwp..dddddddd',
  pearl: '..BBBB...BbbBBB.BbwbBBBBBbbBBkBBBBBBkBBBBBBBBBBB.BBBBBB...BBBB..',
  gold: '...........yyyy...ywyyyy.ywyyyyYywyyyyYYyyyyyYY.YYYYYY..........',
  iron: '...........gggg...gwgggg.gwggggdgwggggddgggggdd.dddddd..........',
  resin: '...oo.....oooo...oyooOo.oyoooooOooooooOo.oOoooo...oooo.....O....',
  brush: '......ss.....sss....oos....oo.....nn.....nn.....nn......N.......',
  moss: '..r.....rprE.r..Er.Erpr..E..Er..EEEEEEEEEeEEeEEeEEeEEEeEEEEEEEEE',
  bone: '.....ww......www...wwwww..www.....www...wwwww...www......ww.....',
  rod: '......yy.....yYy....yYy....yYy....yYy....yYy....yYy.....yy......',
  trident: 'b..b..b.b..b..b.bBbbbBb...bbb......B.......B.......B.......B....',
  totem: '..yyyy...yeyyey..yyyyyy.yyyyyyyyyYyyyyYy..yYYy....yyyy....Y..Y..',
  debris: 'NNnNNNNNNnssnNNNnsNNsnNNNsNnsNnNNnssNNsnNNNNnsnNNnNNNnNNNNNNNNNN',
  diamond: '..bbbb...bwbbbb.bwbbbbbBbbbbbbBB.bbbbBB...bbBB.....BB...........',
  sponge: 'yyYyyyyyyyyyyYyyYyyyyyyyyyyYyyyYyyyyyyyyyYyyyYyyyyyyyyyyyyYyyyYy',
  heart: '.bb..bb.bwbbbbbBbbbbbbbBbbbbbbBB.bbbbBB...bbBB.....BB...........',
  bamboo: '.E..e.....e.e..E..EEe.E.....eE......e....E..EE....E.e....EEe....',
  scute: '..nnnn...nSnnSn.nnnnnnnnnSnnSnnnnnnnnnnN.nSnnSN...nnNN..........',
  web: 'w..w..w..w.w.w...wwwww..wwwwwwww..wwwww..w.w.w.ww..w..w....w....',
  disc: '..kkkk...kddddk.kdkeekdkkdewwedkkdewwedkkdkeekdk.kddddk...kkkk..',
  anvil: 'dddddddd.dddddd....dd......dd......dd.....dddd..dddddddddddddddd',
  tnt: 'rrrrrrrrrrrrrrrrwwwwwwwwwkwkkwkwwkwkkwkwwwwwwwwwrrrrrrrrrrrrrrrr',
  creeper: 'eeeeeeeeeEeeeeEeekkeekkeekkeekkeeeekkeeeeekkkkeeeEkkkkeeeekeekee',
  book: '........nnnnnnn.nssssss.nsNNNss.nssssss.nsNNsss.nssssss.nnnnnnn.',
  chicken: '..www.....wkwyy...wwwrr.w.www...wwwwww...wwwww....www.....y.y...',
  mycelium: 'pgppgpgpggpgppggpSgpPgpSnNnnNnnnnnnNnnNnNnnnnnnNnnNnNnnnnNnnnnNn',
  shroom: '..nnnn...nnSnnn.nnnnnnSnnSnnnnnnNNNssNNN...ss......ss.....ssss..',
  coral: '.r...r...r.r.r.p.rrr.r.p..r..rrpb.r..r.pbbrr.rpp.b.rrrp...bbrr..',
  carrot: '.....e.e....eEe.....oeEe...ooo....oOoo...ooooo...oOo.....oo.....',
  quartz: '......w..w...ww..ww..wg..wg.wwg..wgwwwg.wwgwwgg.wwgwwgdddddddddd',
  wart: '..rr.rr..rOrrOr..rrr.rr.rr.rrr..rOrrOrrr.rr.rrOr..N..Nr.NNNNNNNN',
  beet: '...e.e....eEeE.....eE.....rrrr...rrOrrr..rrrrOr...rrrr......r...',
  dirt: 'nnNnnnnNnSnnNnnnnSSnnnSnNnSnnSSnnnSSnSnnnNnSSnnNnnnnSnnnNnnNnnnn',
  clay: 'gggdgggggdggggggggggggdggggdggggdgggggggggggdgggggdgggggggggggdg',
  pumpkin: '...EE...oooOoooooOooooOookkookkooOooooOookokkokoookkkkooOoooOooO',
  cactus: '..eEEe...wEEEEw...EeEE...wEEeEw...EEEE...wEeEEw...EEEE..SSSSSSSS',
  berry: '...EE.....EeE.E..rr.EEE.rwrr.rr.rrrrrwrr.rr.rrrr.....rr.........',
  honey: '..yyyy...yOyyOy.yyyOOyyyyOyyyyOyyOyyyyOyyyyOOyyy.yOyyOy...yyyy..',
  wool: 'wwwgwwwwwgwwwwgwwwwwgwwwgwwwwwwgwwgwwwwwwwwwwgwwwgwwwwwwwwwwgwwg',
  rabbit: '.n..n....nS.nS...nS.nS...nnnnn..nknnknn.nnnrnnn..nsssn....nnn...',
  potion: '...nn......gg......gg.....g..g...gppppg..gpppwg..gppppg...gggg..',
  slime: 'eeeeeeeeeEEEEEEeeEkEEkEeeEkEEkEeeEEEEEEeeEEEkEEeeEEEEEEeeeeeeeee',
  frog: 'sssSssssssyyyysssyywwyysSywwwwyssywwwwySsyywwyysssyyyyssssssSsss',
  amethyst: '...p......pwp..p..ppp.ppp.ppppwppppPppPp.ppPpPp..PPPPPP.dddddddd',
  sulfur: 'yYyyryyyyyyrrryyyyYyryyYryyyyyyyrryyYyyrryyyyyrryyYyyyyryyyyYyyy',
  key: '..bbbb...bB..Bb..b....b..bBbbBb....bB......bbb.....bB......bbb..',
  sculk: 'PPPPBPPPPbPPPPbPPPPBPPPPPPsPPsPPBPsPPsPBPPsPPsPPPbPBBPbPPPPPPPPP',
  pot: '..OOOO.....OO.....OooO...OooooO.OokookoOOookkooO.OooooO...OOOO..',
  copper: 'oooooooOoOoooBoOooooooBOooBoooOOoBBooooOooooOooOoOoooooOOOOOOOOO',
  pie: '..........oooo...oOoooo.ooooOoooYyYyYyYyyyyyyyyy.yyyyyy.........',
  horse: '..b.b.....bbbb...bbkbbb..bbbbbbbbbbb.bBbbbbb..B.bBbb....BBBBb...',
  hay: 'yYyryYyyyyYryyYyYyyryYyyrrrrrrrryyYryyYyyYyryyyYyyyrYyyyYyyryyYy',
  fish: '..........bbb....bbbbb.BbkbbbbBBbbbbbbBB.bBbbb.B..bbb...........',
  glass: 'wwwwwwwww..w...ww.w....www.....ww.....www....w.ww...w..wwwwwwwww',
  furnace: 'dddddddddggggggddgkkkkgddggggggddddddddddkkooykddkoyyokddddddddd',
  sword: '......bb.....bwb....bwb.y..bwb..yybwb....yyb....nYyy....N.......',
  skull: '.wwwwww.wwwwwwwwwkkwwkkwwkkwwkkwwwwkkwww.wwwwww..wgwwgw..g.gg.g.',
  clock: '..yyyy...yBBBBy.yBBwBBByyBBwBBByyBBwwwByyBBBBBBy.yBBBBy...yyyy..',
  pick: '..bbbbb....bbbnb.....nbb....nNbb...nN.bb..nN..b..nN.....nN......',
  grass: 'eeeeeeeeeEeeeEeeEnEEnEEnnnNnnnSnnSnnnNnnnnnSnnnnnNnnnnNnnnnnSnnn',
  pickle: '..y......yey..y..eEe.yey.eEe.eEe.eEeyeEe.EEEeEEe..EEeEE.........',
  kelp: '...e......eE.e.....EeE...e.E......eEe......EEe....eE.......E....',
  snow: '..wwww...wwwwwg.wwwwwwggwwwwwwwgwwwwwwggwwwwwggg.wwgggg...gggg..',
  ink: '...SS.....dSSd....dkkd...dkkkkd.dkgkkkkddkkkkkkddkkkkkkd.dddddd.',
  spider: 'n......n.n.nn.n...nNNn..nnNNNNnn..rNNr..nnNrrNnn.n.NN.n.n......n',
  turtle: '..........EeeE...EeEEeE..eEeeEe..EeEEeEssEeeeeEss.EEEE.s.s....s.',
  leaf: '.........eeeeee.eeEeeEeeeEeeeeEe.eeeEee.....E......E.......E....',
  basalt: 'dgdkdgdddgdkdgkdddgkdgkdkdgddgkdkdgddddgkddgkddgddkgkdgdgdkgddgd',
  cobble: 'ggdgggdggdddgddddgggdgggdgggdggggdddgdgdgggdgggdgggdgggddddgdddg',
  drip: 'nnnnnnnn.nSSnSn..nSn.n....Sn.n....nn......n.......n.............',
  ice: 'bbbwbbbbbwbbbbwbbbbbbbbbwbbbwbbbbbbbbbbwbbwbbbbbbbbbbwbbbwbbbbbb',
  glowink: '...SS.....BSSB....BbbB...BbwbbB.BbwbbbbBBbbbbbwBBbbbwbbB.BBBBBB.',
  log: 'NNNNNNNNNnSSSSnNNSnnnnSNNSnSSnSNNSnSSnSNNSnnnnSNNnSSSSnNNNNNNNNN',
  stone: 'ggggggggggdggggggggggdgggggggggggdggggggggggdggggggggggdgggdgggg',
  hang: 'gwggwgwg.g.gw.g..w.wg.w..g.g..g....w..g....g.......g............',
  glowberry: '...E......EEe......E......oyo....oyyyo...oyyyo....oyo...........',
  fungus: '..bBBb...BBoBBB.BoBBBoBBBBBoBBBB...nn......nN......nn.....bnnb..',
  flower: '..r.r....rrrrr....ryr....rrrrr....rEr......E.e....eEe......E....',
  mud: 'NNnNNNNNNkNNNnNNNNNNNNNkNnNNkNNNNNNNNNNNNNkNNnNNnNNNNNNNNNNkNNNN',
};
const cache = {};
export function icon(name) {
  if (cache[name]) return cache[name];
  const c = document.createElement('canvas'); c.width = c.height = 8;
  const x = c.getContext('2d'), a = ART[name] ?? ART.block;
  for (let i = 0; i < 64; i++) if (PAL[a[i]]) { x.fillStyle = PAL[a[i]]; x.fillRect(i % 8, i >> 3, 1, 1); }
  return (cache[name] = c.toDataURL());
}
export const img = (name) => `<img class="ico" src="${icon(name)}" alt="" width="32" height="32">`;
for (const el of document.querySelectorAll('[data-ico]')) el.insertAdjacentHTML('afterbegin', img(el.dataset.ico));

// ---- Gece mavisi zemin ----
{
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d');
  for (let i = 0; i < 256; i++) { const v = 22 + Math.random() * 11 + (i >> 4) % 4 * 1.5; x.fillStyle = `rgb(${v * .75 | 0},${v},${v * 1.55 | 0})`; x.fillRect(i % 16, i >> 4, Math.random() < .3 ? 2 : 1, 1); }
  document.body.style.backgroundImage = `url(${c.toDataURL()})`;
}

// ---- Tıklama ve ortam parçacıkları ----
const pc = document.getElementById('particles'), px = pc.getContext('2d'), PS = 4;
let parts = [], mx = innerWidth / 2, my = innerHeight / 3;
const fit = () => { pc.width = Math.ceil(innerWidth / PS); pc.height = Math.ceil(innerHeight / PS); };
addEventListener('resize', fit); fit();
export function burst(x, y, colors = ['#ff8a2b', '#ffd84a', '#b9501a'], n = 14) {
  for (let i = 0; i < n; i++) parts.push({ x: x / PS, y: y / PS, vx: rnd(-.9, .9), vy: rnd(-1.7, -.2), g: .07, life: rnd(24, 46), s: Math.random() < .4 ? 2 : 1, c: colors[i % colors.length] });
}
const XP = ['#80ff20', '#d8ff6a', '#3fe06f'];
export const xp = (el, n = 18) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, XP, n); };
addEventListener('pointerdown', (e) => burst(e.clientX, e.clientY));
const kar = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.0004, .0012), p: rnd(0, 6.3) }));
function drawParticles(t) {
  px.clearRect(0, 0, pc.width, pc.height);
  px.fillStyle = '#ffffff';
  for (const e of kar) {
    e.y += e.v; if (e.y > 1.02) { e.y = -.02; e.x = Math.random(); }
    px.globalAlpha = .28 + .16 * Math.sin(t / 700 + e.p);
    px.fillRect((e.x + Math.sin(t / 1900 + e.p) * .012) * pc.width | 0, e.y * pc.height | 0, 1, 1);
  }
  parts = parts.filter((p) => --p.life > 0);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; px.globalAlpha = Math.min(1, p.life / 14); px.fillStyle = p.c; px.fillRect(p.x | 0, p.y | 0, p.s, p.s); }
  px.globalAlpha = 1;
}

// ---- Yılbaşı sahnesi: karlı ladin ormanı ----
const hero = document.getElementById('hero'), hc = document.getElementById('scene'), h = hc.getContext('2d'), HS = 4;
let W, H, back, trees, heroOn = false, par = 0;
const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.0009, .0024), p: rnd(0, 6.3), z: rnd(.5, 1.4) }));
const golem = { x: .1, to: .55, step: 0 }, BULB = ['#ff5a4a', '#ffd84a', '#3fe06f', '#58c8ff', '#ff8ad0'];
// Kat kat ladin: her katın üst iki sırası kar
function spruce(c, x, base, n, leaf, dark, snow) {
  c.fillStyle = dark; c.fillRect(x - 1, base - 3, 2, 3);
  for (let i = 0; i < n; i++) {
    const w = 1 + i % 6 + (i / 6 | 0) * 2, y = base - 3 - n + i;
    c.fillStyle = i % 6 < 2 ? snow : i % 6 === 5 ? dark : leaf; c.fillRect(x - w, y, w * 2, 1);
    if (i % 6 === 2) { c.fillStyle = snow; c.fillRect(x - w, y, 2, 1); c.fillRect(x + w - 3, y, 2, 1); }
  }
}
function buildScene() {
  W = hc.width = Math.ceil(hero.clientWidth / HS); H = hc.height = Math.ceil(hero.clientHeight / HS);
  const mk = () => { const c = document.createElement('canvas'); c.width = W + 40; c.height = H; return c; };
  back = mk(); trees = mk();
  let c = back.getContext('2d');
  const sky = ['#070b1e', '#0b1230', '#101b40', '#182852', '#223764', '#2f4a78'];
  sky.forEach((s, i) => { c.fillStyle = s; c.fillRect(0, H * i / 6 | 0, W + 40, H / 6 + 1); });
  const mxx = W * .7 | 0; // köşeli ay
  c.fillStyle = '#ffffff14'; c.fillRect(mxx - 4, 12, 22, 22); c.fillStyle = '#f3f0dc'; c.fillRect(mxx, 16, 14, 14);
  c.fillStyle = '#d5d0b6'; for (const [a, b, w] of [[2, 3, 3], [8, 2, 2], [6, 8, 4], [2, 10, 2], [11, 6, 2]]) c.fillRect(mxx + a, 16 + b, w, 2);
  for (let x = 0; x < W + 40; x++) { c.fillStyle = '#8fa8cc'; const y = H - 19 - Math.sin(x / 23) * 4 - Math.sin(x / 9) * 1.5 | 0; c.fillRect(x, y, 1, H); c.fillStyle = '#b9cbe6'; c.fillRect(x, y, 1, 2); }
  for (let x = 2; x < W + 40; x += rnd(7, 13)) spruce(c, x | 0, H - 9, rnd(13, 21) | 0, '#1f4a4c', '#163739', '#9db8d6');
  c = trees.getContext('2d');
  const wide = W > 200, tx = W * .9 + 20 | 0, ev = W * .78 | 0;
  for (let x = 4; x < W + 40; x += rnd(26, 46)) if (Math.abs(x - tx) > 18 && !(wide && x > ev - 14 && x < ev + 38)) spruce(c, x | 0, H - 8, rnd(24, 36) | 0, '#1d6b45', '#124a30', '#eef5ff');
  if (wide) { // ışığı yanan kulübe
    const y = H - 22;
    for (let i = 0; i < 14; i++) { c.fillStyle = i % 3 === 2 ? '#4a2f1b' : '#7a5230'; c.fillRect(ev, y + i, 24, 1); }
    c.fillStyle = '#6d7480'; c.fillRect(ev + 17, y - 13, 4, 8);
    for (let i = 0; i < 9; i++) { c.fillStyle = i < 7 ? '#f4f8ff' : '#5a3a22'; c.fillRect(ev + 9 - i * 1.4 | 0, y - 8 + i, 6 + i * 2.8 | 0, 1); }
    c.fillStyle = '#eef5ff'; c.fillRect(ev + 16, y - 14, 6, 1);
    c.fillStyle = '#3b2415'; c.fillRect(ev + 4, y + 5, 5, 9); c.fillStyle = '#ffd84a'; c.fillRect(ev + 13, y + 4, 7, 5); c.fillStyle = '#4a2f1b'; c.fillRect(ev + 16, y + 4, 1, 5); c.fillRect(ev + 13, y + 6, 7, 1);
    c.fillStyle = '#d8392b'; c.fillRect(ev + 5, y + 6, 3, 1); c.fillStyle = '#3fae3f'; c.fillRect(ev + 5, y + 7, 3, 2);
  }
  spruce(c, tx, H - 8, 42, '#1f7a4a', '#145434', '#eef5ff');
  for (const [a, w, k, r] of [[-15, 7, '#d8392b', '#ffd84a'], [-7, 5, '#3f7fe0', '#ffffff'], [6, 6, '#3fae3f', '#ff5a4a'], [13, 5, '#b06bea', '#ffd84a']]) { c.fillStyle = k; c.fillRect(tx + a, H - 13, w, 5); c.fillStyle = r; c.fillRect(tx + a + (w >> 1), H - 13, 1, 5); c.fillRect(tx + a + (w >> 1) - 1, H - 14, 3, 1); }
  c.fillStyle = '#e8f0fa'; c.fillRect(0, H - 9, W + 40, 9);
  for (let x = 0; x < W + 40; x++) { if (Math.random() < .35) { c.fillStyle = '#ffffff'; c.fillRect(x, H - 10, 1, 1); } if (Math.random() < .4) { c.fillStyle = '#c3d3e8'; c.fillRect(x, H - rnd(1, 7) | 0, 2, 1); } }
}
function drawScene(t) {
  par += (((calm ? .5 : mx / innerWidth) - .5) * 24 - par) * .06;
  h.drawImage(back, -20 - par * .3 | 0, 0);
  for (let i = 0; i < 46; i++) { const a = Math.sin(t / 900 + i * 7.3); if (a > -.3) { h.fillStyle = `rgba(255,255,255,${.25 + a * .4})`; h.fillRect(i * 97.7 % W | 0, i * 31.3 % (H * .45) | 0, 1, 1); } }
  // Kızak ve geyikler
  const sx = (t / 45) % (W * 2.2 + 80) - 60 | 0, sy = 13 + Math.sin(t / 1400) * 3 | 0;
  h.fillStyle = '#ffd84a'; for (let i = 0; i < 6; i++) if (Math.sin(t / 130 + i * 2) > 0) h.fillRect(sx - 4 - i * 3, sy + 5 + i % 3, 1, 1);
  h.fillStyle = '#d8392b'; h.fillRect(sx, sy + 2, 11, 4); h.fillRect(sx, sy, 2, 3); h.fillRect(sx + 5, sy - 3, 4, 5);
  h.fillStyle = '#ffffff'; h.fillRect(sx + 5, sy - 4, 4, 1); h.fillStyle = '#efc9a4'; h.fillRect(sx + 6, sy - 3, 3, 2); h.fillStyle = '#d8392b'; h.fillRect(sx + 5, sy - 6, 3, 2);
  h.fillStyle = '#ffd84a'; h.fillRect(sx - 1, sy + 7, 14, 1);
  for (let i = 0; i < 3; i++) { const gx = sx + 17 + i * 9, gy = sy + (Math.sin(t / 160 + i) > 0 ? 1 : 0); h.fillStyle = '#c08a58'; h.fillRect(gx, gy + 1, 6, 3); h.fillRect(gx + 5, gy - 2, 3, 3); h.fillRect(gx, gy + 4, 1, 2); h.fillRect(gx + 5, gy + 4, 1, 2); h.fillStyle = '#7a5230'; h.fillRect(gx + 5, gy - 4, 1, 2); h.fillRect(gx + 7, gy - 4, 1, 2); if (i === 2) { h.fillStyle = '#ff5a4a'; h.fillRect(gx + 8, gy - 1, 1, 1); } }
  h.drawImage(trees, -20 - par | 0, 0);
  if (W > 200) for (let i = 0; i < 4; i++) { const k = (t / 2600 + i / 4) % 1; h.fillStyle = `rgba(225,232,245,${.4 * (1 - k)})`; h.fillRect((W * .78 | 0) - 2 - par + Math.sin(k * 5 + i) * 2 | 0, H - 38 - k * 14 | 0, 2 + k * 3 | 0, 2); } // baca dumanı
  // Yılbaşı ağacının yıldızı ve ışıkları
  const kx = (W * .9 + 20 | 0) - 20 - par | 0, ky = H - 53, glow = .5 + .5 * Math.sin(t / 620);
  h.fillStyle = `rgba(255,216,74,${.06 + glow * .1})`; for (const r of [12, 8, 5]) h.fillRect(kx - r, ky - r + 1, r * 2, r * 2);
  h.fillStyle = '#ffd84a'; h.fillRect(kx - 1, ky - 2, 2, 6); h.fillRect(kx - 3, ky, 6, 2); h.fillStyle = '#fff6c8'; h.fillRect(kx - 1, ky, 2, 2);
  for (let i = 0; i < 24; i++) { const r = 5 + i * 1.5 | 0, w = 1 + r % 6 + (r / 6 | 0) * 2 - 1, x = kx + Math.sin(i * 2.4) * w | 0; if (Math.sin(t / 420 + i * 1.9) > -.35) { h.fillStyle = BULB[i % 5]; h.fillRect(x, ky + r, 1 + i % 2, 1 + i % 2); } }
  // Kar golemi
  if (Math.abs(golem.to - golem.x) > .004) { golem.x += Math.sign(golem.to - golem.x) * .0006; golem.step += .1; } else golem.to = rnd(.05, .8);
  const cx = golem.x * W | 0, gy = H - 8 - (Math.sin(golem.step) > 0 ? 1 : 0), look = golem.to > golem.x ? 1 : 0;
  h.fillStyle = '#7a5230'; h.fillRect(cx - 4, gy - 14, 4, 1); h.fillRect(cx + 9, gy - 14, 4, 1); h.fillRect(cx - 4, gy - 16, 1, 2); h.fillRect(cx + 12, gy - 16, 1, 2);
  h.fillStyle = '#ffffff'; h.fillRect(cx - 1, gy - 9, 11, 9); h.fillRect(cx, gy - 17, 9, 8); h.fillStyle = '#cddcee'; h.fillRect(cx - 1, gy - 2, 11, 2); h.fillRect(cx, gy - 10, 9, 1);
  h.fillStyle = '#ff5a4a'; h.fillRect(cx, gy - 17, 9, 2); h.fillRect(cx + (look ? 1 : 6), gy - 15, 2, 4);
  h.fillStyle = '#e88a2b'; h.fillRect(cx + 1, gy - 24, 7, 7); h.fillStyle = '#3b2415'; h.fillRect(cx + 2 + look, gy - 22, 1, 2); h.fillRect(cx + 5 + look, gy - 22, 1, 2); h.fillRect(cx + 2 + look, gy - 19, 4, 1);
  h.fillStyle = '#d8392b'; h.fillRect(cx + 1, gy - 28, 7, 3); h.fillRect(cx + 3, gy - 30, 5, 2); h.fillStyle = '#ffffff'; h.fillRect(cx, gy - 25, 9, 1); h.fillRect(cx + (look ? 0 : 8), gy - 30, 2, 2);
  // Tepeden sarkan ışık dizisi
  for (let x = 0; x < W; x++) { const y = Math.sin(x % 44 / 44 * Math.PI) * 5 | 0; h.fillStyle = '#12301f'; h.fillRect(x, y, 1, 1); if (x % 11 === 5) { const i = x / 11 | 0, on = Math.sin(t / 500 + i * 2.1) > -.2; h.fillStyle = BULB[i % 5]; h.globalAlpha = on ? 1 : .35; h.fillRect(x - 1, y + 1, 2, 3); if (on) { h.globalAlpha = .16; h.fillRect(x - 3, y - 1, 6, 7); } h.globalAlpha = 1; } }
  for (const l of flakes) { // yağan kar
    l.y += l.v * l.z; l.x -= .0003 * l.z; if (l.y > 1) { l.y = -.03; l.x = Math.random() * 1.2; }
    h.fillStyle = l.z > 1 ? '#ffffff' : '#b9cbe6'; const s = l.z > 1.15 ? 2 : 1; h.fillRect((l.x + Math.sin(t / 800 + l.p) * .012) * W | 0, l.y * H | 0, s, s);
  }
}
if (hero.clientWidth) buildScene();
let bw = hero.clientWidth; const refit = () => { if (hero.clientWidth && hero.clientWidth !== bw) { bw = hero.clientWidth; buildScene(); } }; addEventListener('resize', refit); // gizliyken genişlik 0
new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; if (heroOn) refit(); }).observe(hero);

// ---- Meşale ışığı, kaydırma çubuğu, hotbar ----
const torch = document.getElementById('torch'), bar = document.getElementById('xpbar'), lvl = document.getElementById('level');
const slots = [...document.querySelectorAll('.hotbar a')], sel = document.getElementById('selector'), itemName = document.getElementById('itemname');
let tx = mx, ty = my, active = 0;
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
const onScroll = () => { bar.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight))})`; };
const place = () => { sel.style.transform = `translateX(${slots[active].offsetLeft}px)`; sel.style.width = slots[active].offsetWidth + 'px'; };
export function setSlot(view) {
  active = Math.max(0, slots.findIndex((a) => view.querySelector(a.hash))); lvl.textContent = active + 1;
  slots.forEach((a, i) => (i === active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  place(); onScroll();
  itemName.textContent = slots[active].textContent.trim();
  itemName.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' });
  lvl.animate([{ transform: `translateX(-50%) scale(1.7)`, opacity: .3 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 300, easing: 'steps(5)' });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { place(); onScroll(); });
document.fonts.ready.then(place);
addEventListener('keydown', (e) => { // Minecraft gibi rakam tuşları
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input,select,textarea') || !slots[e.key - 1]) return;
  slots[e.key - 1].click();
});

let prev = 0;
function frame(t) {
  if (t - prev > 15) { prev = t; if (heroOn) drawScene(t); drawParticles(t); } // 144 Hz ekranda da 60 Hz hızında aksın
  { tx += (mx - tx) * .12; ty += (my - ty) * .12; torch.style.transform = `translate(${tx}px,${ty}px)`; }
  requestAnimationFrame(frame); // sekme gizliyken tarayıcı zaten durdurur
}
requestAnimationFrame(frame);

// ---- Başlık harfleri ve splash yazısı ----
const h1 = document.querySelector('h1'); h1.setAttribute('aria-label', h1.textContent);
let li = 0;
h1.innerHTML = h1.textContent.split(' ').map((w) => `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="ch" style="--i:${li++}">${c}</span>`).join('')}</span>`).join(' ');
const splash = document.getElementById('splash');
const LINES = ['Fiyatlar brüt fiyatlardır', 'Mutlu yıllar!', 'Fener yapma!', 'Kafayı satma!', 'Creeper? Eyvah!', 'Buğday 3$!', 'Arkana bakma!', 'Tavana çıkma!', 'Patates de para!', '%100 piksel!'];
splash.addEventListener('click', () => {
  splash.textContent = LINES[(LINES.indexOf(splash.textContent) + 1) % LINES.length];
  splash.animate([{ opacity: 0, scale: .4 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'steps(6)' });
});

// ---- Görününce belirme, büyülü yazı ----
const RUNES = 'ABCDEFGHKLMNPRSTUVYZ0123456789#$%&?';
function scramble(el) {
  const text = el.textContent, start = performance.now(), D = 550;
  el.setAttribute('aria-label', text); el.style.minHeight = el.offsetHeight + 'px';
  const step = (t) => {
    const k = Math.min(1, (t - start) / D), n = text.length * k | 0;
    el.textContent = text.slice(0, n) + [...text.slice(n)].map((c) => (c === ' ' ? c : RUNES[Math.random() * RUNES.length | 0])).join('');
    if (k < 1) requestAnimationFrame(step); else { el.textContent = text; el.removeAttribute('aria-label'); el.style.minHeight = ''; }
  };
  requestAnimationFrame(step);
}
const io = new IntersectionObserver((es) => {
  es.filter((e) => e.isIntersecting).forEach((e, i) => {
    const el = e.target; io.unobserve(el);
    el.style.setProperty('--d', Math.min(i, 8) * 55 + 'ms'); el.classList.replace('wait', 'show');
    el.addEventListener('animationend', (ev) => ev.target === el && el.classList.remove('show'));
    if (el.tagName === 'H2') scramble(el);
  });
}, { rootMargin: '0px 0px -6% 0px' });
export function reveal() {
  for (const el of document.querySelectorAll('h2,.panel:not(.card),.scroll,.list>div,#nerftakip li')) { el.classList.add('wait'); io.observe(el); }
}

// ---- Liste yeniden çizilince kartlar yeni yerine kayar ----
export function flip(box, render) {
  const old = new Map([...box.children].map((e) => [e.id, e.getBoundingClientRect()]));
  render();
  for (const e of box.children) {
    if (!old.size) continue;
    const was = old.get(e.id), now = e.getBoundingClientRect(), dx = was ? was.left - now.left : 0, dy = was ? was.top - now.top : 0;
    if (!was) e.animate([{ opacity: 0 }, { opacity: 1 }], 250);
    else if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
}

// ---- İlerleme bildirimi ----
const toast = document.getElementById('toast'), got = new Set();
function advance(key, name, ico) {
  if (got.has(key)) return; got.add(key);
  toast.innerHTML = img(ico) + '<div><b>İlerleme Kaydedildi!</b><span></span></div>';
  toast.querySelector('span').textContent = name;
  const off = 'translateX(110%)';
  toast.getAnimations().forEach((a) => a.cancel());
  toast.animate([{ transform: off, opacity: 0 }, { transform: 'none', opacity: 1, offset: .1 }, { transform: 'none', opacity: 1, offset: .9 }, { transform: off, opacity: 0 }], { duration: 3400, easing: 'ease-out' });
}

document.getElementById('chicken').innerHTML = img('chicken');
document.getElementById('chicken').addEventListener('click', (e) => { burst(e.clientX, e.clientY, ['#ffffff', '#efe3c6'], 24); advance('chicken', 'Tavuğu rahatsız ettin', 'egg'); });
onScroll();
