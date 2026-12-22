// Cattings, a brown tabby and white cat, modelled on the owner's own cat. LOCKED: this folder stands alone and design changes must not touch it. See README.md here.
import * as T from './three.js';

// His build: design D7 (Chonk, rounder), chosen by the owner. 1 is the standard size for most parts.
const BASE = { hw: 1.123, hh: 0.84, hd: 0.86, hs: 1, taper: 0.06, ear: 0.8, earW: 1, spread: 1, eye: 0.9, gap: 1, lid: 1, pupil: 1, muz: 1.15, bw: 1.178, bh: 0.84, bd: 1.025, limb: 1.475, paw: 1.12, leg: 1, warm: 0, stripe: 1, bib: 1, hair: 1, seg: 1, flat: false };
let V = BASE;

export const MOVES = { wave: 2.2, dance: 8, jump: 1.8, spin: 1.8, cheer: 2.6, think: 3, sleep: 6, walk: 60, talk: 60 };
const REST = { x: 0, y: 0, ry: 0, rx: 0, rz: 0, sq: 1, la: .32, ra: .32, lf: 0, rf: 0, ll: 0, rl: 0, eye: 1, open: 0 };
const { sin, cos, PI, abs, max, min } = Math;

let heading = 0; // direction of travel: 0 faces the viewer, positive turns right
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
  walk: t => { const s = sin(t * 9); return { ry: heading, y: abs(cos(t * 9)) * .06, ll: s * .6, rl: -s * .6, lf: -s * .5, rf: s * .5, la: .2, ra: .2 }; },
  talk: t => ({ y: sin(t * 3) * .025, ry: sin(t * 1.1) * .16, la: .4 + sin(t * 3.1) * .22, ra: .75 + sin(t * 4.3) * .4, rf: .5 + sin(t * 3.7) * .25, open: sin(t * 15) + sin(t * 6.3) * .7 > 0 ? 1 : 0 }),
  think: t => ({ rz: .12, ry: .35, rx: -.06, ra: 2.1, rf: 1.1, la: .15, y: sin(t * 2) * .02 }),
  sleep: t => ({ rz: .16, rx: .16, sq: .95 + sin(t * 1.6) * .025, y: -.06, la: .12, ra: .12, eye: .07 }),
};

// The coat is painted onto the shapes point by point. Colors are kept as [r, g, b].
const hex = c => { const o = new T.Color(c); return [o.r, o.g, o.b]; };
let FUR; const coat = w => FUR = { base: hex(w > 0 ? '#93704d' : w < 0 ? '#76706a' : '#7f6b57'), grey: hex(w > 0 ? '#775f49' : w < 0 ? '#5f5d5c' : '#665d54'), dark: hex('#2b231d'), tan: hex(w > 0 ? '#c08a58' : w < 0 ? '#8f8478' : '#ab8664'), cream: hex('#d3bda3'), white: hex('#f7f2ea') };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), step = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const near = (v, at, w) => 1 - step(w * .45, w, abs(v - at)); // 1 on a stripe, fading to 0 at its edge
const ink = (c, k) => mix(c, FUR.dark, min(1, k * V.stripe));
function paint(geo, shape, color) { // shape moves each point, color says what fur grows there
  if (V.flat) geo = geo.toNonIndexed(); // paper craft: one color for each facet
  const P = geo.attributes.position, out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const q = shape(P.getX(i), P.getY(i), P.getZ(i)); out.set(color(P.getX(i), P.getY(i), P.getZ(i)), i * 3); P.setXYZ(i, ...q); }
  if (V.flat) for (let i = 0; i < out.length; i += 9) for (let k = 0; k < 3; k++) out[i + k] = out[i + 3 + k] = out[i + 6 + k] = (out[i + k] + out[i + 3 + k] + out[i + 6 + k]) / 3;
  geo.setAttribute('color', new P.constructor(out, 3)); geo.computeVertexNormals(); return geo;
}
function headFur(x, y, z) {
  const ax = abs(x), front = step(-.1, .35, z); let c = mix(FUR.base, FUR.grey, step(.1, .8, y) * .5 + step(.1, -.7, z) * .4);
  c = mix(c, FUR.tan, front * near(y, -.12, .5) * .6);
  // The tabby M: lines from the brow over the top of the head
  const fan = ax / (.55 + y * .6), top = step(.3, .48, y); for (const [a, w] of [[0, .07], [.2, .075], [.42, .08], [.68, .08]]) c = ink(c, near(fan, a + sin(y * 9) * .015, w) * top * .9);
  c = mix(c, FUR.cream, front * near(y, .3, .1) * near(ax, .36, .2) * .7); // pale brows
  // Lines from the eyes across the cheeks, then bands round the back
  c = ink(c, near(y, .06 - (ax - .5) * .28, .055) * step(.52, .62, ax) * .9); c = ink(c, near(y, -.24 - (ax - .5) * .1, .05) * step(.5, .64, ax) * .8);
  c = ink(c, near(ax, .085 + (.3 - y) * .1, .035) * front * near(y, .16, .2) * .55);
  if (z < 0) c = ink(c, (near(ax, .16, .1) + near(ax, .5, .09)) * step(0, -.3, z) * .6);
  // White chin and muzzle, with a narrow blaze up one side of the nose
  const w = max(step(-.3, -.42, y + ax * .22 - (V.bib - 1) * .3) * step(.05, .4, z), near(x, .115, .06 * V.bib) * step(.18, .02, y) * step(.5, .7, z), step(-.72, -.85, y));
  return mix(c, FUR.white, w);
}
function bodyFur(x, y, z) {
  const ax = abs(x), wave = sin(ax * 7 + 1) * .05; let c = mix(FUR.base, FUR.grey, step(.5, -.6, z) * .7);
  let k = 0; for (const a of [-.72, -.48, -.24, 0, .24, .48, .7]) k = max(k, near(y, a + wave - z * .12, .075)); c = ink(c, k * step(.15, .5, ax) * (.5 + sin(x * 11 + y * 13) * .2));
  c = ink(c, near(ax, 0, .2) * step(0, -.3, z) * .8);
  const bib = .4 * V.bib + sin(y * 5) * .05 - step(.0, .9, -y) * .04; return mix(c, FUR.white, step(bib + .05, bib - .05, ax) * step(.1, .3, z));
}
const limbFur = (from, gap) => (x, y, z) => mix(mix(mix(FUR.base, FUR.grey, .4), FUR.dark, near(((y + 9) % gap) / gap, .5, .34) * .85), FUR.white, step(from + .03, from - .03, y + z * .15));
const earFur = (x, y) => mix(mix(FUR.base, FUR.grey, .4), FUR.dark, step(.1, .4, y) * .55);

export function createAvatar(canvas, opts = {}) {
  V = { ...BASE, ...opts.v }; coat(V.warm); const v = V, segs = (a, b) => [max(8, Math.round(a * v.seg)), max(6, Math.round(b * v.seg))];
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  R.setPixelRatio(min(devicePixelRatio || 1, 2)); R.setSize(260, 300, false);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 260 / 300, .1, 50); cam.position.set(0, .75, 10.6); cam.lookAt(0, .3, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0xa89c90, 2.1));
  const key = new T.DirectionalLight(0xfff8ee, 2.2); key.position.set(3, 5, 6); const rim = new T.DirectionalLight(0xfff4e6, 2.4); rim.position.set(-4, 4, -3); const rim2 = new T.DirectionalLight(0xfff4e6, 2.4); rim2.position.set(4, 2, -4); scene.add(key, rim, rim2);

  const std = (c, rough = .5) => new T.MeshStandardMaterial({ color: c, roughness: rough });
  // Fur: painted colors plus fine hairs, drawn as short streaks
  const fur = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, flatShading: v.flat });
  fur.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHair;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHair = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vHair;
float hash3(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hair(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat lum = diffuseColor.g; float h = hair(vHair * vec3(46., 13., 46.) + 40.) * .65 + hair(vHair * vec3(90., 26., 90.) + 80.) * .35; diffuseColor.rgb *= mix(vec3(mix(1., mix(.55, 1.45, h), ${v.hair.toFixed(2)})), vec3(mix(1., mix(.88, 1.1, h), ${v.hair.toFixed(2)})), smoothstep(.4, .8, lum));`);
  };
  const pale = std('#f7f2ea', .85), dark = std('#120d0a', .18), rimEye = std('#2b1f18', .6), iris = std('#c4a02c', .22), shine = std('#ffffff', .4), pink = std('#c97f76', .5), inner = std('#c99f90', .85), sunMat = std('#ffffff', .5), wear = std('#ffffff', .55);
  const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
  const ball = new T.SphereGeometry(1, 40, 28), who = new T.Group(), body = new T.Group(); scene.add(who); who.add(body);

  // Body, then a head that tilts a little on its own
  const smooth = () => new T.SphereGeometry(1, ...segs(150, 110));
  body.add(mesh(paint(smooth(), (x, y, z) => { const k = 1 - .2 * step(-.2, .9, y); return [x * k, y, z * k]; }, bodyFur), fur, 0, v.bh - 1.4, 0, v.bw, v.bh, v.bd));
  const head = new T.Group(); head.position.y = v.bh * 2 - 1.4 + .26 * v.hs * v.hh / .86; head.scale.setScalar(v.hs); body.add(head);
  head.add(mesh(paint(smooth(), (x, y, z) => [x * (1 - v.taper * step(-.05, -.95, y) - .06 * step(.3, 1, y)), y, z * (1 + .05 * step(.1, -.5, y))], headFur), fur, 0, 0, 0, v.hw, v.hh, v.hd));
  const fy = v.hh / .86, fz = v.hd - .86; // keeps the face on the surface of any head shape
  // Ears: broad, with rounded tips
  const earShape = h => (x, y, z) => { const t = min(.999, (y + h / 2) / h), k = Math.pow(1 - t * t, .72) / (1 - t); return [x * k, y, z * k]; };
  const innerGeo = paint(new T.ConeGeometry(.25, .74, 32, 14), earShape(.74), () => FUR.cream);
  const earGeo = paint(new T.ConeGeometry(.34, .95, max(7, Math.round(40 * v.seg)), 16), earShape(.95), earFur);
  const ears = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .6 * v.hw * v.spread, .56 * fy - (v.spread - 1) * .5, -.02); g.rotation.set(-.04, s * .3, -s * .38 * v.spread); g.scale.set(v.ear * v.earW, v.ear, v.ear); g.add(mesh(earGeo, fur, 0, .3, 0, 1, 1, .42), mesh(innerGeo, inner, 0, .24, .1, 1, 1, .32)); head.add(g); return g; });
  // Amber eyes with dark rims
  const eyes = [-1, 1].map(s => { const g = new T.Group(); const ex = .37 * v.gap * v.hw; g.position.set(s * ex, .05 * fy, v.hd * Math.sqrt(1 - (ex / v.hw) ** 2) - .042); g.scale.setScalar(v.eye); g.rotation.set(0, s * .38, s * .16); g.add(mesh(ball, rimEye, 0, 0, -.012, .222, .198, .1), mesh(ball, iris, 0, 0, .012, .188, .168, .1), mesh(ball, dark, 0, 0, .078, min(.15, .088 * v.pupil), min(.15, .118 * (1 + (v.pupil - 1) * .4)), .05), mesh(ball, shine, .05, .065, .115, .036, .04, .02)); head.add(g); return g; });
  // Nose bridge, muzzle, pink nose, whiskers and mouth
  const bridge = paint(new T.SphereGeometry(1, 60, 40), (x, y, z) => [x, y, z], (x, y) => mix(mix(FUR.tan, FUR.base, step(0, .9, y)), FUR.white, step(.42, .6, x)));
  const face = new T.Group(); face.position.set(0, (v.hh - .86) * -.2, fz); face.scale.set(v.muz, fy, 1); head.add(face);
  face.add(mesh(bridge, fur, 0, -.08, .76, .13, .27, .15), mesh(ball, pale, -.125, -.31, .8, .185, .14, .15), mesh(ball, pale, .125, -.31, .8, .185, .14, .15), mesh(ball, pale, 0, -.43, .72, .17, .12, .14), mesh(ball, pink, 0, -.215, .925, .08, .05, .045));
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const w = mesh(new T.CylinderGeometry(.008, .004, .74, 6), shine, s * .64, -.3 + k * .06, .82); w.rotation.set(0, s * .45, PI / 2 + s * k * .16); face.add(w); }
  const smile = new T.Group(); for (const s of [-1, 1]) { const m = mesh(new T.TorusGeometry(.065, .013, 8, 18, PI), rimEye, s * .065, -.315, .945); m.rotation.z = PI; smile.add(m); }
  const laugh = mesh(ball, dark, 0, -.38, .92, .085, .085, .05); face.add(smile, laugh);
  // A short stump of a tail that wiggles
  const tail = []; { const g = new T.Group(); g.position.set(0, -.9, -.52 * v.bd / .57); g.add(mesh(paint(new T.SphereGeometry(1, 40, 28), (x, y, z) => [x, y, z], (x, y) => mix(FUR.grey, FUR.dark, .35 + step(-.1, .6, y) * .5)), fur, 0, .05, -.06, .15, .19, .17)); body.add(g); tail.push(g); }
  const pivot = (geo, m, x, y, end, em) => { const g = new T.Group(); g.position.set(x, y, 0); const l = mesh(geo, m, 0, -end * .5, 0); g.add(l, mesh(ball, em, 0, -end, .02, .2, .19, .2)); return g; };
  const armGeo = paint(new T.CapsuleGeometry(.125, .4, 10, 28, 40), (x, y, z) => [x, y, z], limbFur(-.12, .15)), legGeo = paint(new T.CapsuleGeometry(.17, .3, 10, 28, 40), (x, y, z) => [x, y, z], limbFur(.0, .16));
  const arms = [-1, 1].map(s => { const g = pivot(armGeo, fur, s * .56, -.36, .56, pale); g.children[0].scale.set(v.limb, 1, v.limb); g.children[1].scale.multiplyScalar(v.paw); body.add(g); return g; });
  const legs = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .33 * max(.8, v.bw / .66), -1, 0); g.scale.set(v.paw, 1, v.paw); g.add(mesh(legGeo, fur, 0, -.18, 0), mesh(ball, pale, 0, -.42, .1, .22, .15, .31)); who.add(g); return g; });

  // Things it can wear
  const W = { sun: new T.Group(), bow: new T.Group(), cap: new T.Group(), glasses: new T.Group(), none: new T.Group() };
  W.sun.position.y = 1.9; W.sun.add(mesh(ball, sunMat, 0, 0, 0, .25, .25, .25));
  const rays = new T.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, c = mesh(new T.ConeGeometry(.055, .15, 10), sunMat, cos(a) * .4, sin(a) * .4, 0); c.rotation.z = a - PI / 2; rays.add(c); } W.sun.add(rays);
  W.bow.position.set(0, -.36, .66); for (const s of [-1, 1]) { const c = mesh(new T.ConeGeometry(.2, .36, 20), wear, s * .2, 0, .02); c.rotation.z = s * PI / 2; W.bow.add(c); } W.bow.add(mesh(ball, dark, 0, 0, .06, .1, .11, .1));
  W.cap.position.set(0, 1.1, .06); W.cap.rotation.x = -.1; W.cap.scale.setScalar(.6); W.cap.add(mesh(new T.SphereGeometry(.93, 36, 18, 0, PI * 2, 0, PI / 2), wear, 0, 0, 0, 1, .72, .95), mesh(new T.CylinderGeometry(.62, .62, .07, 36), wear, 0, .03, .72), mesh(ball, dark, 0, .67, 0, .09, .07, .09));
  W.glasses.position.set(0, .5, 1); for (const s of [-1, 1]) W.glasses.add(mesh(new T.TorusGeometry(.3, .035, 12, 36), pale, s * .39, 0, 0)); W.glasses.add(mesh(new T.CylinderGeometry(.03, .03, .2, 10), pale, 0, .03, .02)); W.glasses.children[2].rotation.z = PI / 2;
  body.add(...Object.values(W));
  const shade = mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .16 }), 0, -1.6, 0, 1, .7, 1); shade.rotation.x = -PI / 2; scene.add(shade);

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cur = { ...REST };
  let move = 'idle', began = 0, last = 0, raf = 0, wearing = 'none', dead = false;
  function set(o) {
    if (o.wear) wearing = W[o.wear] ? o.wear : 'none';
    if ('night' in o) rays.visible = !o.night; // sun by day, moon by night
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
    const lively = move === 'sleep' ? .35 : /idle|think|talk/.test(move) ? 1 : 2.4, tt = calm.matches ? 0 : t;
    tail.forEach((g, n) => { g.rotation.z = sin(tt * 3 * lively) * .22; });
    ears.forEach((g, n) => { g.rotation.z = (n ? -.38 : .38) + (tt % 5.3 < .22 && tt % 2 < 1 === !!n ? sin(tt * 40) * .1 : 0); }); head.rotation.z = -cur.rz * .45 + (move === 'idle' ? sin(tt * .8) * .05 : 0);
    // Raised arms reach up and out from the shoulder, so the head doesn't hide the paws
    [cur.la, cur.ra].forEach((raise, n) => { const up = max(0, min(1, (raise - .8) / 1.4)), a = arms[n]; a.position.set((n ? 1 : -1) * (v.bw * .85 + up * .04), -.34 + (v.bh - .78) * 1.5, .04 + up * .5 * v.hs); a.scale.y = 1 + up * .5; a.children[1].scale.y = .19 * v.paw / a.scale.y; });
    for (const e of eyes) e.scale.y = v.eye * max(.06, cur.eye * blink * v.lid); laugh.visible = (move === 'talk' ? want.open : cur.open) > .5; smile.visible = !laugh.visible;
    if (!calm.matches) { rays.rotation.z = t * .5; W.sun.position.y = 1.9 + sin(t * 2.2) * .05; }
    const s = 1 - cur.y * .35; shade.scale.set(s * v.bw * 1.12, s * .8, 1); shade.position.x = cur.x; R.render(scene, cam);
  }
  function loop(ms) { raf = 0; if (dead || document.hidden || !canvas.isConnected || canvas.closest('[hidden]')) return; if (move !== 'idle' || ms / 1000 - last > .03) draw(ms); if (!calm.matches || move !== 'idle') raf = requestAnimationFrame(loop); }
  const run = () => { if (!raf && !dead) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', () => { dead = true; opts.onlost?.(); });
  set({ wear: 'none', ...opts }); run();
  return { free() { dead = true; cancelAnimationFrame(raf); R.dispose(); R.forceContextLoss(); }, set, run, rest() { if (move === 'walk' || move === 'talk') { move = 'idle'; began = performance.now() / 1000; run(); } }, walk(a) { heading = a; move = 'walk'; began = performance.now() / 1000; run(); }, play(m) { if (!MOVES[m]) return 0; move = m; began = performance.now() / 1000; cur.ry %= PI * 2; run(); return MOVES[m] * 1000; }, get move() { return move; } };
}
