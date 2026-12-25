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

// ---- Derin kayrak dokulu zemin ----
{
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d');
  for (let i = 0; i < 256; i++) { const v = 22 + Math.random() * 11 + (i >> 4) % 4 * 1.5; x.fillStyle = `rgb(${v},${v},${v + 5})`; x.fillRect(i % 16, i >> 4, Math.random() < .3 ? 2 : 1, 1); }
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
const embers = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.0004, .0012), p: rnd(0, 6.3) }));
function drawParticles(t) {
  px.clearRect(0, 0, pc.width, pc.height);
  for (const e of embers) {
    e.y -= e.v; if (e.y < -.02) { e.y = 1.02; e.x = Math.random(); }
    px.globalAlpha = .18 + .22 * Math.sin(t / 700 + e.p); if (px.globalAlpha < 0) px.globalAlpha = 0;
    px.fillStyle = '#ff9a40'; px.fillRect((e.x + Math.sin(t / 1900 + e.p) * .012) * pc.width | 0, e.y * pc.height | 0, 1, 1);
  }
  parts = parts.filter((p) => --p.life > 0);
  for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; px.globalAlpha = Math.min(1, p.life / 14); px.fillStyle = p.c; px.fillRect(p.x | 0, p.y | 0, p.s, p.s); }
  px.globalAlpha = 1;
}

// ---- Soluk Bahçe sahnesi ----
const hero = document.getElementById('hero'), hc = document.getElementById('scene'), h = hc.getContext('2d'), HS = 4;
let W, H, back, trees, heroOn = false, over = false, par = 0;
const leaves = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.0009, .0024), p: rnd(0, 6.3), z: rnd(.5, 1.4) }));
const creak = { x: .1, to: .62, step: 0 };
function buildScene() {
  W = hc.width = Math.ceil(hero.clientWidth / HS); H = hc.height = Math.ceil(hero.clientHeight / HS);
  const mk = () => { const c = document.createElement('canvas'); c.width = W + 40; c.height = H; return c; };
  back = mk(); trees = mk();
  let c = back.getContext('2d');
  const sky = ['#0b0d1a', '#0f1322', '#141a2b', '#1b2334', '#243040', '#2f3d4a'];
  sky.forEach((s, i) => { c.fillStyle = s; c.fillRect(0, H * i / 6 | 0, W + 40, H / 6 + 1); });
  const mxx = W * .8 | 0; // köşeli ay
  c.fillStyle = '#ffffff14'; c.fillRect(mxx - 4, 8, 22, 22); c.fillStyle = '#e9ecf2'; c.fillRect(mxx, 12, 14, 14);
  c.fillStyle = '#c3c9d6'; for (const [a, b, w] of [[2, 3, 3], [8, 2, 2], [6, 8, 4], [2, 10, 2], [11, 6, 2]]) c.fillRect(mxx + a, 12 + b, w, 2);
  const tree = (c, x, top, w, trunk, leaf, dark, moss) => {
    c.fillStyle = trunk; c.fillRect(x, top, w, H); c.fillStyle = dark; c.fillRect(x + w - 1, top, 1, H);
    for (let i = 0; i < 7; i++) { const lw = rnd(w * 2.2, w * 4.5) | 0, lx = x + w / 2 - lw / 2 + rnd(-w, w) | 0, ly = top - 9 + i * 2.6 | 0; c.fillStyle = i % 2 ? leaf : dark; c.fillRect(lx, ly, lw, 4); if (moss) { c.fillStyle = moss; for (let k = 0; k < 3; k++) c.fillRect(rnd(lx, lx + lw) | 0, ly + 4, 1, rnd(3, 12)); } }
  };
  for (let x = 0; x < W + 40; x += 11) tree(c, x + rnd(0, 6) | 0, H * rnd(.5, .62) | 0, 3, '#3a4650', '#4a5862', '#35414b');
  c = trees.getContext('2d');
  for (let x = -4; x < W + 40; x += rnd(34, 58)) tree(c, x | 0, H * rnd(.3, .45) | 0, 6, '#8d8983', '#9aa39f', '#6d716f', '#838c88');
  c.fillStyle = '#7d8783'; c.fillRect(0, H - 9, W + 40, 9);
  for (let x = 0; x < W + 40; x++) { c.fillStyle = Math.random() < .5 ? '#8f9a95' : '#6b7571'; c.fillRect(x, H - 9 - (Math.random() < .25), 1, 2); if (Math.random() < .4) { c.fillStyle = '#5c6562'; c.fillRect(x, H - rnd(1, 6) | 0, 2, 1); } }
}
function drawScene(t) {
  par += (((calm ? .5 : mx / innerWidth) - .5) * 24 - par) * .06;
  h.drawImage(back, -20 - par * .3 | 0, 0);
  for (let i = 0; i < 46; i++) { const a = Math.sin(t / 900 + i * 7.3); if (a > -.3) { h.fillStyle = `rgba(255,255,255,${.25 + a * .4})`; h.fillRect(i * 97.7 % W | 0, i * 31.3 % (H * .45) | 0, 1, 1); } }
  h.fillStyle = 'rgba(214,224,236,.13)'; // köşeli bulutlar
  for (let i = 0; i < 5; i++) { const x = ((i * 71 + t / 260) % (W + 70)) - 60 | 0, y = 7 + i * 13 % 34; h.fillRect(x, y, 44, 4); h.fillRect(x + 9, y - 4, 22, 4); h.fillRect(x + 16, y + 4, 34, 3); }
  // Gıcırtı: yalnızca ona bakmadığında yürür
  const moving = !over && Math.abs(creak.to - creak.x) > .004;
  if (moving) { creak.x += Math.sign(creak.to - creak.x) * .0007; creak.step += .12; } else if (!over) creak.to = rnd(.05, .9);
  const cx = creak.x * W | 0, gy = H - 9, leg = moving ? Math.round(Math.sin(creak.step) * 1.5) : 0, sway = moving ? Math.round(Math.sin(creak.step / 2)) : 0;
  h.fillStyle = '#4a4744'; h.fillRect(cx + 1 + leg, gy - 9, 2, 10); h.fillRect(cx + 5 - leg, gy - 9, 2, 10);
  h.fillStyle = '#625e59'; h.fillRect(cx, gy - 19, 8, 11); h.fillRect(cx - 2, gy - 18, 2, 12); h.fillRect(cx + 8, gy - 18, 2, 9);
  h.fillRect(cx + 1 + sway, gy - 27, 6, 7); h.fillRect(cx + sway, gy - 30, 1, 5); h.fillRect(cx + 6 + sway, gy - 31, 1, 5);
  if (t % 4200 > 160) { const l = Math.sign((mx - hero.getBoundingClientRect().left) / HS - cx - 4); h.fillStyle = '#ff8a2b'; h.fillRect(cx + 2 + sway + (l > 0), gy - 25, 1, 2); h.fillRect(cx + 4 + sway + (l > 0), gy - 25, 1, 2); }
  h.drawImage(trees, -20 - par | 0, 0);
  // Gıcırtı Kalbi ışığı ve damlayan reçine
  const kx = W * .9 - par | 0, ky = H - 26, glow = .5 + .5 * Math.sin(t / 620);
  h.fillStyle = `rgba(255,138,43,${.05 + glow * .09})`; for (const r of [15, 10, 6]) h.fillRect(kx - r + 4, ky - r + 4, r * 2, r * 2);
  h.fillStyle = '#6d6a65'; h.fillRect(kx, ky, 8, 17); h.fillStyle = '#8d8983'; h.fillRect(kx, ky, 1, 17); h.fillStyle = '#3b2415'; h.fillRect(kx + 2, ky + 2, 4, 6);
  h.fillStyle = glow > .5 ? '#ffb45e' : '#ff8a2b'; h.fillRect(kx + 3, ky + 3, 2, 4);
  h.fillStyle = '#ff8a2b'; const dr = t / 1500 % 1; h.fillRect(kx + 1, ky + 9, 2, 1 + dr * 3 | 0); if (dr > .5) h.fillRect(kx + 1, ky + 9 + (dr - .5) * 16 | 0, 1, 2);
  for (const l of leaves) { // dökülen yapraklar
    l.y += l.v * l.z; l.x -= .0004 * l.z; if (l.y > 1) { l.y = -.03; l.x = Math.random() * 1.2; }
    h.fillStyle = l.z > 1 ? '#c9d0cb' : '#8f9995'; h.fillRect((l.x + Math.sin(t / 800 + l.p) * .012) * W | 0, l.y * H | 0, Math.sin(t / 300 + l.p) > 0 ? 2 : 1, 1);
  }
}
if (hero.clientWidth) buildScene();
let bw = hero.clientWidth; const refit = () => { if (hero.clientWidth && hero.clientWidth !== bw) { bw = hero.clientWidth; buildScene(); } }; addEventListener('resize', refit); // gizliyken genişlik 0
hero.addEventListener('pointerenter', () => (over = true)); hero.addEventListener('pointerleave', () => (over = false));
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
addEventListener('keydown', (e) => { // Minecraft gibi 1-6 tuşları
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
const LINES = ['Reçine nerflendi!', 'Fener yapma!', 'Kafayı satma!', 'Creeper? Eyvah!', 'Buğday 3$!', 'Arkana bakma!', 'Tavana çıkma!', 'Patates de para!', '%100 piksel!'];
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
  for (const el of document.querySelectorAll('h2,.panel:not(.card),.scroll,.list>div,details.farm,#nerftakip li')) { el.classList.add('wait'); io.observe(el); }
}

// ---- Liste yeniden çizilince satırlar yeni yerine kayar, çubuklar eski değerinden büyür ----
export function flip(box, render) {
  const old = new Map([...box.children].map((e) => [e.id, [e.getBoundingClientRect(), e.querySelector('.bar i')?.style.getPropertyValue('--v') || 0]]));
  render();
  for (const e of box.children) {
    const [was, v] = old.get(e.id) ?? [null, 0], b = e.querySelector('.bar i');
    b?.animate([{ transform: `scaleX(${v})` }, { transform: `scaleX(${b.style.getPropertyValue('--v')})` }], { duration: old.size ? 350 : 900, easing: 'steps(14)' });
    if (!old.size) continue;
    const now = e.getBoundingClientRect(), dx = was ? was.left - now.left : 0, dy = was ? was.top - now.top : 0;
    if (!was) e.animate([{ opacity: 0 }, { opacity: 1 }], 250);
    else if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
}
const last = {};
export function count(el, key, to, fmt) {
  const from = last[key] ?? 0, start = performance.now(); last[key] = to;
  if (from === to) return;
  const step = (t) => { const k = Math.min(1, (t - start) / 700), e = 1 - (1 - k) ** 3; el.textContent = fmt(from + (to - from) * e); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
  el.textContent = fmt(from); requestAnimationFrame(step);
}

// ---- İlerleme bildirimi ----
const toast = document.getElementById('toast'), got = new Set();
export function advance(key, name, ico) {
  if (got.has(key)) return; got.add(key);
  toast.innerHTML = img(ico) + '<div><b>İlerleme Kaydedildi!</b><span></span></div>';
  toast.querySelector('span').textContent = name;
  const off = 'translateX(110%)';
  toast.getAnimations().forEach((a) => a.cancel());
  toast.animate([{ transform: off, opacity: 0 }, { transform: 'none', opacity: 1, offset: .1 }, { transform: 'none', opacity: 1, offset: .9 }, { transform: off, opacity: 0 }], { duration: 3400, easing: 'ease-out' });
}
export const shake = (el) => { if (!calm) el.animate([0, -4, 4, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 260, easing: 'steps(6)' }); };

document.getElementById('chicken').innerHTML = img('chicken');
document.getElementById('chicken').addEventListener('click', (e) => { burst(e.clientX, e.clientY, ['#ffffff', '#efe3c6'], 24); advance('chicken', 'Tavuğu rahatsız ettin', 'egg'); });
onScroll();
