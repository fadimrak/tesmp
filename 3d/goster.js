// Farm modellerini çizen 3D pencere. three.js ve modeller yalnızca bir farm açılınca yüklenir.
import * as T from './three.js';
import { blok, varlik, DOKU, KOMSU, adi, sayilir } from './bloklar.js';

// Dosya: gzip( JSON başlık + satır sonu + hücreler ). Hücre sırası y, z, x; 0 hava, n palet[n-1]
export async function yukle(id) {
  const r = await fetch(new URL(`m/${id}.bin`, import.meta.url)); if (!r.ok) throw Error('model yok: ' + id);
  return coz(new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
}
export function coz(u) {
  const n = u.indexOf(10), m = JSON.parse(new TextDecoder().decode(u.subarray(0, n))), h = u.slice(n + 1);
  m.h = m.p.length > 255 ? new Uint16Array(h.buffer) : h; return m;
}

// Katman ağı. at(x,y,z) palet sırası verir; aynı yüzler yan yana gelince tek dörtgende birleşir
export function orgu(m, B, y, at, varliklar) {
  const [w, , d] = m.b, out = [[], []], ix = [[], []], ISIK = [.55, .7, .86, 1];
  const yaz = (f, x, z, nh, nv, ao) => {
    const c = f.tr ? 1 : 0, v = out[c], i0 = v.length / 8;
    for (let j = 0; j < 4; j++) {
      const p = f.p[j], a = f.hx !== undefined && p[f.hx] > .5 ? nh - 1 : 0, b = f.hx !== undefined && p[f.vx] > .5 ? nv - 1 : 0, q = [p[0] + x, p[1] + y, p[2] + z];
      if (a) q[f.hx] += a; if (b) q[f.vx] += b;
      v.push(q[0], q[1], q[2], f.uv[j][0] + (a ? f.dh[0] * a : 0) + (b ? f.dv[0] * b : 0), f.uv[j][1] + (a ? f.dh[1] * a : 0) + (b ? f.dv[1] * b : 0), f.t, f.l * (ao ? ISIK[ao[j]] : 1), 0);
    }
    if (ao && ao[0] + ao[2] < ao[1] + ao[3]) ix[c].push(i0 + 1, i0 + 3, i0 + 2, i0 + 1, i0, i0 + 3); else ix[c].push(i0, i0 + 3, i0 + 2, i0, i0 + 2, i0 + 1);
    return i0;
  };
  const etkin = (x, z) => { const i = at(x, y, z); if (!i) return null; const b = B[i]; return b.su && B[at(x, y + 1, z)]?.su ? b.dolu : b; };
  const dolu = (x, yy, z) => { const i = at(x, yy, z); return i ? B[i].solid : false; };
  for (let i = 0; i < 6; i++) {
    const [dx, dy, dz] = KOMSU[i], opp = i ^ 1, mask = new Array(w * d).fill(null);
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      const b = etkin(x, z); if (!b || !b.f[i].length) continue;
      const nb = B[at(x + dx, y + dy, z + dz)];
      for (const f of b.f[i]) {
        if (f.sinir && nb && (nb.solid || (f.su ? nb.su : f.tr || b.kes ? (b.kes ? nb === b : nb.grup === b.grup && nb.kapat[opp].has(f.r)) : !nb.tr && nb.kapat[opp].has(f.r)))) continue;
        let ao = null;
        if (b.solid && !b.g) {
          let tam = true; ao = [3, 3, 3, 3];
          for (let j = 0; j < 4; j++) {
            const h = [0, 0, 0], v = [0, 0, 0]; h[f.hx] = f.p[j][f.hx] > .5 ? 1 : -1; v[f.vx] = f.p[j][f.vx] > .5 ? 1 : -1;
            const X = x + dx, Y = y + dy, Z = z + dz, a = dolu(X + h[0], Y + h[1], Z + h[2]), c = dolu(X + v[0], Y + v[1], Z + v[2]), e = dolu(X + h[0] + v[0], Y + h[1] + v[1], Z + h[2] + v[2]);
            ao[j] = a && c ? 0 : 3 - a - c - e; if (ao[j] < 3) tam = false;
          }
          if (tam) ao = null;
        }
        if (!ao && b.f[i].length === 1 && f.h) mask[z * w + x] = f; else yaz(f, x, z, 1, 1, ao);
      }
    }
    // Açgözlü birleştirme: üst/alt yüzlerde iki yönde, yan yüzlerde tek yönde
    const alongZ = i > 3;
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      const f = mask[z * w + x]; if (!f) continue; let a = 1, b = 1;
      if (alongZ) { while (z + a < d && mask[(z + a) * w + x] === f) a++; for (let q = 0; q < a; q++) mask[(z + q) * w + x] = null; yaz(f, x, z, a, 1); continue; }
      while (x + a < w && mask[z * w + x + a] === f) a++;
      if (i < 2 && f.v) dis: while (z + b < d) { for (let q = 0; q < a; q++) if (mask[(z + b) * w + x + q] !== f) break dis; b++; }
      for (let r = 0; r < b; r++) for (let q = 0; q < a; q++) mask[(z + r) * w + x + q] = null;
      yaz(f, x, z, a, b);
    }
  }
  for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const i = at(x, y, z); if (i) for (const q of B[i].q) { const n = yaz(q, x, z, 1, 1); ix[0].push(n, n + 2, n + 3, n, n + 1, n + 2); } }
  for (const [ad, vx, vy, vz, yon] of varliklar) for (const fs of varlik(ad, yon).f) for (const f of fs) yaz({ ...f, hx: undefined, p: f.p.map((p) => [p[0] + vx - .5, p[1] + vy - y, p[2] + vz - .5]) }, 0, 0, 1, 1);
  return out.map((v, c) => ({ v: new Float32Array(v), i: new Uint32Array(ix[c]) }));
}

const VS = 'precision highp float;in vec3 position;in vec4 t;uniform mat4 projectionMatrix,modelViewMatrix;out vec4 q;void main(){q=t;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS = 'precision highp float;precision highp sampler2DArray;uniform sampler2DArray s;uniform float k;in vec4 q;out vec4 c;void main(){vec4 t=texture(s,q.xyz);if(t.a<k)discard;c=vec4(min(t.rgb*q.w,1.),k>.2?1.:t.a);}';
let R = null; // tek çizici: her farmda yeniden kurulursa tarayıcı WebGL bağlamı sınırına takılır
const cizici = () => (R ??= new T.WebGLRenderer({ antialias: true, alpha: true }));

export async function ac(kutu, id, names) {
  const m = await yukle(id); if (!kutu.isConnected) return {};
  const [w, h, d] = m.b, bk = m.p.map((s) => blok(s)), B = [undefined, ...bk], n1 = w * d;
  const st = { y: h - 1, tek: false, kesit: false }, r = cizici(), cv = r.domElement;
  const zKes = Math.ceil(d / 2), hucre = (x, y, z) => (x < 0 || z < 0 || y < 0 || x >= w || z >= d || y >= h || st.kesit && z >= zKes ? 0 : m.h[y * n1 + z * w + x]);
  const adlar = m.p.map((s) => adi(s, names)), $ = (q) => kutu.querySelector(q);
  kutu.innerHTML = `<div class="sahne"><div class="ust"><button type="button" data-v="genel">Genel</button><button type="button" data-v="ust">Üstten</button><button type="button" data-v="kesit" aria-pressed="false">Kesit</button></div><div class="yan"><button type="button" data-v="+" aria-label="Yaklaş">+</button><button type="button" data-v="-" aria-label="Uzaklaş">−</button>${document.fullscreenEnabled ? '<button type="button" data-v="tam" aria-label="Tam ekran">⛶</button>' : ''}</div><output></output>${h > 1 ? `<div class="kat"><label>Yükseklik <b class="num"></b><input type="range" min="0" max="${h - 1}" value="${h - 1}"></label><button type="button" data-v="tek" aria-pressed="false">Tek kat</button></div>` : ''}</div>`;
  const sahne = $('.sahne'), yazi = $('output'), ipucu = matchMedia('(pointer:coarse)').matches ? 'Sürükleyip çevir, adını görmek için bloğa dokun' : 'Sürükleyip çevir, tekerlekle yaklaş, adını görmek için bloğa tıkla';
  yazi.textContent = ipucu; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Farmın 3D modeli'); sahne.prepend(cv);

  for (const v of m.v ?? []) varlik(v[0], v[4]);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 4000), ctl = new T.OrbitControls(cam, cv), kok = Math.hypot(w, h, d);
  ctl.zoomToCursor = true; ctl.minDistance = 2; ctl.maxDistance = kok * 5; ctl.enableDamping = true; ctl.dampingFactor = .14; ctl.maxPolarAngle = 3.05;
  const dok = new Uint8Array(1024 * DOKU.length); DOKU.forEach((t, i) => dok.set(t, i * 1024));
  const tex = new T.DataArrayTexture(dok, 16, 16, DOKU.length); Object.assign(tex, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.NearestFilter, minFilter: T.NearestMipmapLinearFilter, generateMipmaps: true, needsUpdate: true });
  const mat = [.35, .01].map((k, i) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: { s: { value: tex }, k: { value: k } }, transparent: !!i, depthWrite: !i }));
  const kure = new T.Sphere(new T.Vector3(w / 2, h / 2, d / 2), kok);
  const izgara = new T.GridHelper(Math.ceil(Math.max(w, d) * 1.6 / 16) * 16, Math.ceil(Math.max(w, d) * 1.6 / 16) * 4, 0x4a5a66, 0x33404a); izgara.position.set(w / 2, -.02, d / 2); scene.add(izgara);
  const cerceve = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.02, 1.02, 1.02)), new T.LineBasicMaterial({ color: 0xffff55, depthTest: false })); cerceve.visible = false; cerceve.renderOrder = 9; scene.add(cerceve);

  // Katman başına ağ; kesilen katman üstü açık olarak ayrıca kurulur
  const depo = new Map(); let raf = 0, canli = true;
  const katman = (y, ust, alt) => {
    const a = `${y},${ust},${alt},${st.kesit}`; if (depo.has(a)) return depo.get(a);
    const at = (x, yy, z) => (yy > y && ust || yy < y && alt ? 0 : hucre(x, yy, z)), vs = (m.v ?? []).filter((v) => Math.max(0, Math.min(h - 1, Math.floor(v[2] + .01))) === y && !(st.kesit && v[3] >= zKes));
    const g = orgu(m, B, y, at, vs).map(({ v, i }, c) => {
      if (!i.length) return null; const geo = new T.BufferGeometry(), pos = new Float32Array(v.length / 8 * 3), t = new Float32Array(v.length / 2);
      for (let k = 0; k < v.length / 8; k++) { pos.set(v.subarray(k * 8, k * 8 + 3), k * 3); t.set(v.subarray(k * 8 + 3, k * 8 + 7), k * 4); }
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('t', new T.BufferAttribute(t, 4)); geo.setIndex(new T.BufferAttribute(i, 1)); geo.boundingSphere = kure;
      const me = new T.Mesh(geo, mat[c]); me.renderOrder = c ? 2 : 0; me.visible = false; scene.add(me); return me;
    });
    depo.set(a, g); return g;
  };
  let acik = [];
  const kur = () => {
    for (const g of acik) for (const q of g) if (q) q.visible = false; acik = [];
    for (let y = st.tek ? st.y : 0; y <= st.y; y++) acik.push(katman(y, y === st.y && st.y < h - 1, st.tek && y > 0));
    for (const g of acik) for (const q of g) if (q) q.visible = true;
    const b = $('.kat b'); if (b) b.textContent = `${st.y + 1} / ${h}`; cerceve.visible = false; ciz();
  };
  const ciz = () => { raf ||= requestAnimationFrame(() => { raf = 0; if (!canli) return; const s = ctl.update(); r.render(scene, cam); if (s) ciz(); }); };
  // İlk bakış farmın gövdesine: ince iskele ve su kuleleri kadrajı küçültmesin
  const L0 = Array.from({ length: h }, (_, y) => { let n = 0; for (let i = y * n1; i < (y + 1) * n1; i++) if (m.h[i]) n++; return n; }), esik = Math.max(...L0) * .03, alt = L0.findIndex((n) => n >= esik), ust = L0.findLastIndex((n) => n >= esik) + 1;
  const sigdir = (yon, a = 0, z = h) => { // kutunun köşeleri ekrana sığana kadar geri git
    const v = new T.Vector3(...yon).normalize(), o = new T.Vector3(w / 2, (a + z) / 2, d / 2); ctl.target.copy(o); let u = kok;
    for (let k = 0; k < 6; k++) { cam.position.copy(o).addScaledVector(v, u); cam.lookAt(o); cam.updateMatrixWorld(); let e = 0; for (let c = 0; c < 8; c++) { const p = new T.Vector3(c & 1 ? w : 0, c & 2 ? z : a, c & 4 ? d : 0).project(cam); e = Math.max(e, Math.abs(p.x), Math.abs(p.y)); } u *= Math.max(.3, e * 1.06); }
    ciz();
  };
  let ilk = true; const boyut = () => { const a = sahne.clientWidth, b = sahne.clientHeight - ($('.kat')?.offsetHeight ?? 0); if (!a || !b) return; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(a, b); cam.aspect = a / b; cam.updateProjectionMatrix(); if (ilk) { ilk = false; sigdir([.62, .55, 1], alt, ust); } ciz(); };
  const goz = new ResizeObserver(boyut); goz.observe(sahne); ctl.addEventListener('change', ciz);

  const sec = (e) => {
    const k = cv.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - k.x) / k.width * 2 - 1, 1 - (e.clientY - k.y) / k.height * 2), cam);
    const vur = ray.intersectObjects(acik.flat().filter(Boolean))[0]; cerceve.visible = false; yazi.textContent = ipucu; ciz(); if (!vur) return;
    const p = vur.point.clone().addScaledVector(vur.face.normal, -.02), c = [p.x, p.y, p.z].map(Math.floor), i = hucre(...c), v = i ? null : (m.v ?? []).map((q) => [q, Math.hypot(q[1] - p.x, q[2] + .8 - p.y, q[3] - p.z)]).sort((a, b) => a[1] - b[1])[0];
    if (!i && !(v && v[1] < 2)) return;
    yazi.innerHTML = `<b>${i ? adlar[i - 1] : varlik(v[0][0]).ad}</b> <span class="mute num">${c[0] + 1}, ${c[1] + 1}, ${c[2] + 1}</span>`; if (i) { cerceve.position.set(c[0] + .5, c[1] + .5, c[2] + .5); cerceve.visible = true; }
  };
  const son = new AbortController(), { signal } = son; let bas = null;
  cv.addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY]; }, { signal }); cv.addEventListener('pointerup', (e) => { if (bas && e.button === 0 && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < 6) sec(e); bas = null; }, { signal });
  sahne.addEventListener('click', (e) => {
    const b = e.target.closest('button'), v = b?.dataset.v; if (!v) return;
    if (v === 'genel') sigdir([.62, .55, 1], 0, st.y + 1); if (v === 'ust') sigdir([0, 1, .001], 0, st.y + 1);
    if (v === 'kesit' || v === 'tek') { st[v] = !st[v]; b.setAttribute('aria-pressed', st[v]); kur(); }
    if (v === '+' || v === '-') { cam.position.sub(ctl.target).multiplyScalar(v === '+' ? .75 : 1.33).add(ctl.target); ciz(); }
    if (v === 'tam') document.fullscreenElement ? document.exitFullscreen() : sahne.requestFullscreen();
  });
  $('.kat input')?.addEventListener('input', (e) => { st.y = +e.target.value; kur(); });
  boyut(); kur();

  // Blok listesi modelin kendisinden sayılır
  const say = new Map(); for (const i of m.h) if (i && sayilir(m.p[i - 1])) say.set(adlar[i - 1], (say.get(adlar[i - 1]) ?? 0) + 1);
  const can = new Map(); for (const [ad] of m.v ?? []) if (/minecart|boat|raft|fox|armadillo|bee|villager|sheep|chicken/.test(ad)) can.set(varlik(ad).ad, (can.get(varlik(ad).ad) ?? 0) + 1); // canlılar ve araçlar da malzeme, ama yığılmaz
  return { m, bloklar: [...[...say].sort((a, b) => b[1] - a[1]), ...[...can].map((x) => [...x, 1])], kapat() {
    canli = false; cancelAnimationFrame(raf); goz.disconnect(); ctl.dispose(); son.abort(); for (const g of depo.values()) for (const q of g) q?.geometry.dispose(); mat.forEach((q) => q.dispose()); tex.dispose(); izgara.geometry.dispose(); cerceve.geometry.dispose(); cv.remove();
  } };
}
