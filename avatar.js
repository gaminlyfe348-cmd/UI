// The 3D helper: a small original character built from simple shapes, posed in code.
import * as T from './vendor/three.js';

export const MOVES = { wave: 2.2, dance: 8, jump: 1.8, spin: 1.8, cheer: 2.6, think: 3, sleep: 6 };
const REST = { x: 0, y: 0, ry: 0, rx: 0, rz: 0, sq: 1, la: .32, ra: .32, lf: 0, rf: 0, ll: 0, rl: 0, eye: 1, open: 0 };
const { sin, cos, PI, abs, max, min } = Math;

// Each move returns the parts of the pose it changes at time t (seconds).
const POSE = {
  idle: t => ({ y: sin(t * 1.8) * .035, sq: 1 + sin(t * 1.8) * .012, ry: sin(t * .45) * .28, rz: sin(t * .7) * .025, la: .32 + sin(t * 1.8) * .05, ra: .32 + sin(t * 1.8) * .05 }),
  wave: t => ({ ra: 2.45 + sin(t * 11) * .38, rz: -.07, ry: -.12, open: 1 }),
  dance: t => {
    const b = t * PI * 2.1, up = abs(sin(b));
    if (t < 2.8) return { x: sin(b) * .22, y: up * .16, rz: sin(b) * .2, la: 1.6 + sin(b) * 1.1, ra: 1.6 - sin(b) * 1.1, ll: max(0, sin(b)) * .7, rl: max(0, -sin(b)) * .7, open: 1 };
    if (t < 4.4) return { ry: (t - 2.8) / 1.6 * PI * 4, y: up * .12, la: 1.75, ra: 1.75, open: 1 };
    if (t < 6.4) return { y: up * .3, sq: .94 + up * .1, la: 2.7, ra: 2.7, lf: sin(b) * .5, rf: -sin(b) * .5, ll: up * .4, rl: up * .4, open: 1, eye: .15 };
    return { x: sin(b / 2) * .3, rz: -sin(b / 2) * .22, ry: sin(b / 2) * .6, la: 1 + sin(b) * .7, ra: 1 - sin(b) * .7, lf: .9, rf: .9, y: up * .1, open: 1 };
  },
  jump: t => { const p = (t % .9) / .9, h = p < .2 ? 0 : sin((p - .2) / .8 * PI); return { y: h * .75, sq: p < .2 ? 1 - p * .9 : 1 + h * .07, la: .4 + h * 2.1, ra: .4 + h * 2.1, ll: h * .5, rl: h * .5, open: h > .2 ? 1 : 0 }; },
  spin: t => { const p = min(t / 1.5, 1), e = p * p * (3 - 2 * p); return { ry: e * PI * 4, y: sin(p * PI) * .3, la: .4 + sin(p * PI) * 1.3, ra: .4 + sin(p * PI) * 1.3, open: 1 }; },
  cheer: t => ({ y: abs(sin(t * 7)) * .32, la: 2.6 + sin(t * 14) * .2, ra: 2.6 - sin(t * 14) * .2, eye: .15, open: 1 }),
  think: t => ({ rz: .12, ry: .35, rx: -.06, ra: 2.1, rf: 1.1, la: .15, y: sin(t * 2) * .02 }),
  sleep: t => ({ rz: .16, rx: .16, sq: .95 + sin(t * 1.6) * .025, y: -.06, la: .12, ra: .12, eye: .07 }),
};

export function createAvatar(canvas, opts = {}) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  R.setPixelRatio(min(devicePixelRatio || 1, 2)); R.setSize(260, 300, false);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 260 / 300, .1, 50); cam.position.set(0, .75, 10.6); cam.lookAt(0, .3, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0x8a94a6, 2.1));
  const key = new T.DirectionalLight(0xfff4e0, 2.6); key.position.set(3, 5, 6); const rim = new T.DirectionalLight(0xcfe2ff, 1.6); rim.position.set(-4, 3, -4); scene.add(key, rim);

  const std = (c, rough = .5) => new T.MeshStandardMaterial({ color: c, roughness: rough });
  const skin = std('#1c5f96', .42), limb = std('#164a75', .5), pale = std('#ffffff', .6), dark = std('#10161d', .18), pink = std('#ff8f86', .8), sunMat = std('#f4b740', .5), wear = std('#e04f4f', .55);
  sunMat.emissive = new T.Color('#f4b740'); sunMat.emissiveIntensity = .45;
  const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
  const ball = new T.SphereGeometry(1, 40, 28), who = new T.Group(), body = new T.Group(); scene.add(who); who.add(body);

  body.add(mesh(ball, skin, 0, .1, 0, 1.12, 1.2, 1), mesh(ball, pale, 0, -.42, .5, .66, .58, .52));
  const eyes = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .36, .42, .9); g.rotation.y = s * .32; g.add(mesh(ball, dark, 0, 0, 0, .155, .215, .09), mesh(ball, pale, .045, .08, .075, .05, .06, .03)); body.add(g); return g; });
  body.add(...[-1, 1].map(s => mesh(ball, pink, s * .66, .14, .76, .13, .085, .06)));
  const smile = mesh(new T.TorusGeometry(.17, .035, 10, 24, PI), dark, 0, .2, .985); smile.rotation.z = PI; smile.rotation.x = -.1;
  const laugh = mesh(ball, dark, 0, .11, .96, .17, .14, .07); body.add(smile, laugh);
  const pivot = (geo, m, x, y, end, em) => { const g = new T.Group(); g.position.set(x, y, 0); const l = mesh(geo, m, 0, -end * .5, 0); g.add(l, mesh(ball, em, 0, -end, .02, .2, .19, .2)); return g; };
  const armGeo = new T.CapsuleGeometry(.14, .46, 6, 14), legGeo = new T.CapsuleGeometry(.17, .3, 6, 14);
  const arms = [-1, 1].map(s => { const g = pivot(armGeo, limb, s * 1.02, .06, .66, skin); body.add(g); return g; });
  const legs = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .42, -.92, 0); g.add(mesh(legGeo, limb, 0, -.2, 0), mesh(ball, skin, 0, -.48, .1, .25, .16, .34)); who.add(g); return g; });

  // Things it can wear
  const W = { sun: new T.Group(), bow: new T.Group(), cap: new T.Group(), glasses: new T.Group(), none: new T.Group() };
  W.sun.position.y = 1.86; W.sun.add(mesh(ball, sunMat, 0, 0, 0, .25, .25, .25));
  const rays = new T.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, c = mesh(new T.ConeGeometry(.055, .15, 10), sunMat, cos(a) * .4, sin(a) * .4, 0); c.rotation.z = a - PI / 2; rays.add(c); } W.sun.add(rays);
  W.bow.position.set(0, -.36, 1); for (const s of [-1, 1]) { const c = mesh(new T.ConeGeometry(.2, .36, 20), wear, s * .2, 0, .02); c.rotation.z = s * PI / 2; W.bow.add(c); } W.bow.add(mesh(ball, wear, 0, 0, .06, .1, .11, .1));
  W.cap.position.set(0, .82, 0); W.cap.rotation.x = -.12; W.cap.add(mesh(new T.SphereGeometry(.93, 36, 18, 0, PI * 2, 0, PI / 2), wear, 0, 0, 0, 1, .72, .95), mesh(new T.CylinderGeometry(.62, .62, .07, 36), wear, 0, .03, .72), mesh(ball, pale, 0, .67, 0, .09, .07, .09));
  W.glasses.position.set(0, .42, 1.02); for (const s of [-1, 1]) W.glasses.add(mesh(new T.TorusGeometry(.27, .035, 12, 36), dark, s * .36, 0, 0)); W.glasses.add(mesh(new T.CylinderGeometry(.03, .03, .2, 10), dark, 0, .03, .02)); W.glasses.children[2].rotation.z = PI / 2;
  body.add(...Object.values(W));
  const shade = mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .16 }), 0, -1.6, 0, 1, .7, 1); shade.rotation.x = -PI / 2; scene.add(shade);

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cur = { ...REST };
  let move = 'idle', began = 0, last = 0, raf = 0, wearing = 'sun', night = false, dead = false;
  function set(o) {
    if (o.color) { skin.color.set(o.color); limb.color.set(o.color).multiplyScalar(.72); }
    if (o.wear) wearing = W[o.wear] ? o.wear : 'none';
    if ('night' in o) { night = o.night; const c = night ? '#dfe8f5' : '#f4b740'; sunMat.color.set(c); sunMat.emissive.set(c); rays.visible = !night; }
    for (const k in W) W[k].visible = k === wearing; draw(performance.now());
  }
  function draw(ms) {
    const t = ms / 1000; if (move !== 'idle' && t - began > MOVES[move]) { move = 'idle'; began = t; cur.ry %= PI * 2; if (cur.ry > PI) cur.ry -= PI * 2; }
    const want = { ...REST, ...(calm.matches ? (move === 'idle' ? {} : POSE[move](.35)) : POSE[move](t - began)) }, k = calm.matches ? 1 : min(1, (t - last) * 13); last = t;
    if (calm.matches) want.ry = 0;
    for (const p in cur) cur[p] += (want[p] - cur[p]) * k;
    const blink = move === 'idle' && !calm.matches && t % 4.2 < .13 ? .08 : 1;
    who.position.set(cur.x, cur.y, 0); who.rotation.set(cur.rx, cur.ry, cur.rz); body.scale.set(1 / Math.sqrt(cur.sq), cur.sq, 1 / Math.sqrt(cur.sq));
    arms[0].rotation.set(-cur.lf, 0, -cur.la); arms[1].rotation.set(-cur.rf, 0, cur.ra); legs[0].rotation.x = -cur.ll; legs[1].rotation.x = -cur.rl;
    for (const e of eyes) e.scale.y = max(.06, cur.eye * blink); laugh.visible = cur.open > .5; smile.visible = !laugh.visible;
    if (!calm.matches) { rays.rotation.z = t * .5; W.sun.position.y = 1.86 + sin(t * 2.2) * .05; }
    const s = 1 - cur.y * .35; shade.scale.set(s, s * .7, 1); shade.position.x = cur.x; R.render(scene, cam);
  }
  function loop(ms) { raf = 0; if (dead || document.hidden || !canvas.isConnected || canvas.closest('[hidden]')) return; if (move !== 'idle' || ms / 1000 - last > .03) draw(ms); if (!calm.matches || move !== 'idle') raf = requestAnimationFrame(loop); }
  const run = () => { if (!raf && !dead) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', () => { dead = true; opts.onlost?.(); });
  set({ color: '#1c5f96', wear: 'sun', ...opts }); run();
  return { set, run, play(m) { if (!MOVES[m]) return 0; move = m; began = performance.now() / 1000; cur.ry %= PI * 2; run(); return MOVES[m] * 1000; }, get move() { return move; } };
}
