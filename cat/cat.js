// Cattings, a brown tabby and white cat, modelled on the owner's own cat. LOCKED: this folder stands alone and design changes must not touch it. See README.md here.
// Round build (design D7), short fur (texture A2), on all fours, in black shades: all chosen by the owner.
// The body is one skin, grown over soft shapes and bent by a skeleton, so there are no joins between head, body and legs.
import * as T from './three.js';
import { FUR, mix, step, FLOOR, SPINE, HEAD, FRONT, BACK } from './coat.js';
import { POINTS, CORNERS, DATA } from './body.js';

export const MOVES = { wave: 3, dance: 8, jump: 1.8, spin: 1.8, cheer: 2.8, think: 3.4, sleep: 7, stretch: 4, knead: 4.2, rub: 3.6, walk: 60, talk: 60 };
const { sin, cos, PI, abs, max, min } = Math;
// Pose: place and turn of the whole cat; sit and low (lying) from 0 to 1; hx, hy, hz turn the head;
// f, k: how far each leg swings forward and how much it bends, in the order front left, front right, back left, back right.
const REST = { x: 0, y: 0, ry: .62, rz: 0, puff: 1, sit: 0, low: 0, hx: 0, hy: 0, hz: 0, open: 0, bob: 0, sway: 0, f0: 0, f1: 0, f2: 0, f3: 0, k0: 0, k1: 0, k2: 0, k3: 0 };
const STEP = new Set(['f0', 'f1', 'f2', 'f3', 'k0', 'k1', 'k2', 'k3', 'bob', 'sway']); // parts of the pose that must follow the feet
const NAP = ['knead', 'sleep', 'stretch']; // a nap: he kneads his spot, sleeps, then has a good stretch
const CALM = { idle: .03, sleep: .045, think: .03 }; // seconds between pictures: slow moves need fewer, and none need more than 60 a second
const breathe = t => 1 + sin(t * 1.8) * .012;

let heading = 0, pace = 2.7; // direction of travel: 0 faces the viewer, positive turns right; pace is his speed, so the steps match it
// A cat's walk moves one foot at a time: back left, front left, back right, front right
// On the ground (62% of the step) the paw moves back at a steady speed, so it stays put on the floor as he travels; then it lifts and swings forward.
const gait = (t, speed, reach) => { const o = {}; [.25, .75, 0, .5].forEach((at, n) => { const p = (((t * speed - at) % 1) + 1) % 1, u = (p - .62) / .38; o['f' + n] = p < .62 ? reach * (1 - p / .31) : -reach * cos(u * PI); o['k' + n] = p < .62 ? 0 : sin(u * PI) * reach * 1.5; }); return o; };
// Each move returns the parts of the pose it changes at time t (seconds).
const POSE = {
  idle: t => ({ puff: breathe(t), ry: .62 + sin(t * .3) * .12, hy: -.35 + sin(t * .45) * .4, hx: sin(t * .7) * .05, hz: sin(t * .5) * .05 }),
  walk: t => ({ ry: heading, ...gait(t, pace * .667, .62), bob: sin(t * pace * 1.334 * PI * 2) * .025, sway: sin(t * pace * .667 * PI * 2) * .05, hx: sin(t * pace * 1.334 * PI * 2) * .025 }),
  wave: t => ({ sit: 1, ry: .3, hy: -.2, hz: -.1, f1: 2.35 + sin(t * 10) * .2, k1: -.25 + sin(t * 10 + .6) * .35, open: 1 }),
  dance: t => {
    const b = t * PI * 2.1, up = abs(sin(b));
    if (t < 2.8) return { ry: .5 + sin(b / 2) * .45, x: sin(b / 2) * .18, y: up * .1, rz: sin(b) * .08, f0: max(0, sin(b)) * .9, k0: max(0, sin(b)) * 1.1, f1: max(0, -sin(b)) * .9, k1: max(0, -sin(b)) * 1.1, hz: sin(b) * .2, open: 1 };
    if (t < 4.4) return { ry: .62 + (t - 2.8) / 1.6 * PI * 4, y: up * .12, ...gait(t, 2.6, .5), open: 1 };
    if (t < 6.4) return { sit: 1.12, ry: .3, y: up * .08, f0: 1.7 + sin(b) * .45, f1: 1.7 - sin(b) * .45, k0: .3, k1: .3, hz: sin(b) * .18, open: 1 };
    return { ry: .75 + sin(b) * .3, x: sin(b) * .1, sit: -.3, f0: .5, f1: .5, hx: -.15, hz: sin(b) * .12, open: 1 };
  },
  jump: t => { const p = t % .9, u = max(0, min(1, (p - .22) / .5)), up = sin(u * PI), dip = p < .22 ? sin(p / .22 * PI) : p > .74 ? sin((p - .74) / .16 * PI) * .7 : 0; return { y: up * .75, low: dip * .45, f0: up * .9, f1: up * .9, f2: -up * .8, f3: -up * .8, k0: up * .3, k1: up * .3, k2: up * .3, k3: up * .3, open: up > .2 ? 1 : 0 }; },
  spin: t => ({ ry: .62 + t / 1.8 * PI * 4, y: abs(sin(t * 7)) * .08, ...gait(t, 2.6, .5), open: 1 }),
  cheer: t => ({ sit: 1.15, ry: .25, y: abs(sin(t * 8)) * .12, f0: 2.4 + sin(t * 16) * .15, f1: 2.4 - sin(t * 16) * .15, k0: -.2, k1: -.2, hx: -.12, open: 1 }),
  talk: t => ({ sit: 1, ry: .32 + sin(t * .8) * .1, puff: breathe(t), hy: -.2 + sin(t * 1.1) * .18, hx: sin(t * 3.1) * .05, hz: sin(t * 1.7) * .07, f1: max(0, sin(t * 1.3)) * (.8 + sin(t * 4.3) * .25), k1: max(0, sin(t * 1.3)) * .7, open: sin(t * 15) + sin(t * 6.3) * .7 > 0 ? 1 : 0 }),
  think: t => ({ sit: 1, ry: .45, hy: .2, hz: .2, hx: -.16 + sin(t * 2) * .03, f1: 1.15, k1: 1.5 }),
  sleep: t => ({ low: 1, ry: .75, puff: 1 + sin(t * 1.5) * .025, hx: .3, hz: .14, hy: -.25 }),
  // A long bow with the front paws out, then a lean forward with one back leg after the other trailing behind
  stretch: t => {
    const bow = step(.1, .9, t) * (1 - step(1.9, 2.5, t)), lean = step(2.1, 2.6, t) * (1 - step(3.6, 3.95, t)), side = step(2.9, 3.2, t), yawn = bow > .9 && t > .9 && t < 1.8 ? 1 : 0;
    return { ry: .95, sit: -.62 * bow, f0: .6 * bow - .3 * lean, f1: .6 * bow - .3 * lean, hx: -.3 * bow - .22 * lean, bob: .06 * lean, f2: -1.02 * lean * (1 - side), f3: -1.02 * lean * side, open: yawn };
  },
  // Paws press down in turn, left then right, while he settles lower
  knead: t => { const b = t * PI * 1.7, l = max(0, sin(b)), r = max(0, -sin(b)), down = step(3.4, 4.2, t); return { ry: .55, low: .34 + down * .5, sway: sin(b) * .06, f0: .22 + l * .3, f1: .22 + r * .3, k0: l * 1.3, k1: r * 1.3, hx: .16 + sin(b * 2) * .03, hz: sin(b) * .05, hy: -.12, puff: breathe(t) }; },
  // Leans in and slides one cheek along, then the other
  rub: t => { const on = step(0, .5, t) * (1 - step(3.1, 3.6, t)), b = sin((t - .4) * PI / 1.45); return { ry: .3 + b * .22 * on, x: b * .2 * on, rz: -b * .07 * on, hz: -b * .42 * on, hy: b * .34 * on, hx: .1 * on + abs(b) * .06 * on, sway: b * .08 * on, puff: breathe(t) }; },
};

function paint(geo, shape, color) { // shape moves each point, color says what fur grows there
  const P = geo.attributes.position, out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const q = shape(P.getX(i), P.getY(i), P.getZ(i)); out.set(color(P.getX(i), P.getY(i), P.getZ(i)), i * 3); P.setXYZ(i, ...q); }
  geo.setAttribute('color', new P.constructor(out, 3)); geo.computeVertexNormals(); return geo;
}
const earFur = (x, y) => mix(mix(FUR.base, FUR.grey, .4), FUR.dark, step(.1, .4, y) * .55);

// Unpacks the sculpted body: places, directions, colors, which way the fur lies, and which bones move each point
function unpack() {
  const raw = atob(DATA), b = new Uint8Array(raw.length); for (let i = 0; i < b.length; i++) b[i] = raw.charCodeAt(i);
  const n = POINTS, g = new T.BufferGeometry(), add = (name, a, size, norm) => g.setAttribute(name, new T.BufferAttribute(a, size, norm)); let o = 0; const take = k => b.slice(o, o += k);
  const place = new Uint16Array(take(n * 6).buffer), P = new Float32Array(n * 3), side = new Int8Array(take(n * 3).buffer), N = new Float32Array(n * 3), tint = take(n * 3), C = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) { P[i] = place[i] / 65535 * 4 - 2; N[i] = side[i] / 127; C[i] = (tint[i] / 255) ** 2; }
  add('position', P, 3); add('normal', N, 3); add('color', C, 3); add('flow', new Float32Array(take(n)), 1); add('skinIndex', take(n * 4), 4);
  const W = new Float32Array(take(n * 4)); for (let i = 0; i < W.length; i += 4) { const sum = W[i] + W[i + 1] + W[i + 2] + W[i + 3]; for (let k = 0; k < 4; k++) W[i + k] /= sum; } add('skinWeight', W, 4);
  const T3 = new Uint32Array(CORNERS); let was = 0; for (let i = 0; i < CORNERS; i++) { let d = 0, at = 0, v; do { v = b[o++]; d |= (v & 127) << at; at += 7; } while (v > 127); was += d & 1 ? -(d + 1) / 2 : d / 2; T3[i] = was; }
  g.setIndex(new T.BufferAttribute(T3, 1)); return g;
}
let grown; // unpacked once, then shared

// Joins the still parts of a group that share a material, so the phone draws them in one go. Parts in keep are left to move.
function fuse(group, keep = []) {
  group.updateMatrixWorld(true); const back = group.matrixWorld.clone().invert(), sets = new Map(), old = [];
  (function visit(o) { if (keep.includes(o)) return; if (o.isMesh) { old.push(o); sets.set(o.material, [...(sets.get(o.material) || []), o]); } o.children.forEach(visit); })(group);
  old.forEach(o => o.parent.remove(o));
  for (const [m, parts] of sets) {
    const all = { position: [], normal: [], ...(m.vertexColors && { color: [] }) }, index = []; let base = 0;
    for (const o of parts) {
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld.clone().premultiply(back)), n = g.attributes.position.count;
      for (const k in all) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) all[k].push(a[i]); }
      for (let i = 0; i < g.index.count; i++) index.push(g.index.array[i] + base); base += n; g.dispose();
    }
    const g = new T.BufferGeometry(); for (const k in all) g.setAttribute(k, new T.BufferAttribute(new Float32Array(all[k]), 3)); g.setIndex(index); group.add(new T.Mesh(g, m));
  }
}

export function createAvatar(canvas, opts = {}) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  R.setPixelRatio(min(devicePixelRatio || 1, 2)); R.setSize(260, 300, false);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 260 / 300, .1, 50); cam.position.set(0, 1.9, 10.4); cam.lookAt(0, -.15, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0xa89c90, 2.1));
  const key = new T.DirectionalLight(0xfff8ee, 2.2); key.position.set(3, 5, 6); const rim = new T.DirectionalLight(0xfff4e6, 2.4); rim.position.set(-4, 4, -3); const rim2 = new T.DirectionalLight(0xfff4e6, 2.4); rim2.position.set(4, 2, -4); scene.add(key, rim, rim2);

  const std = (c, rough = .5) => new T.MeshStandardMaterial({ color: c, roughness: rough });
  // Fur: painted colors plus fine hairs, drawn as short streaks: down the face and legs, along the back and sides
  const furry = () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }); m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float flow; varying float vFlow; varying vec3 vHair;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHair = position; vFlow = flow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vFlow; varying vec3 vHair;
float hash3(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hair(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat lum = diffuseColor.g; vec3 q = vHair * mix(vec3(46., 13., 46.), vec3(46., 40., 14.), step(.5, vFlow)); float h = hair(q + 40.) * .65 + hair(q * 2. + 80.) * .35; diffuseColor.rgb *= mix(vec3(mix(1., mix(.55, 1.45, h), 1.)), vec3(mix(1., mix(.88, 1.1, h), 1.)), smoothstep(.4, .8, lum));`);
  }; return m; };
  const fur = furry();
  const pale = std('#f7f2ea', .85), dark = std('#120d0a', .18), rimEye = std('#2b1f18', .6), shine = std('#ffffff', .4), pink = std('#c97f76', .5), inner = std('#c99f90', .85), amber = std('#c9982c', .2), lens = std('#050506', .1), frame = std('#0b0b0d', .35);
  const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
  const ball = new T.SphereGeometry(1, 24, 16), who = new T.Group(); scene.add(who);
  const at = (g, x, y, z) => { g.position.set(x, y, z); return g; }, plain = (x, y, z) => [x, y, z], sphere = (a = 60, b = 44) => new T.SphereGeometry(1, a, b);

  // Bones sit straight under the cat, so each pose sets them in his own space
  const bone = (y, z, x = 0) => { const b = at(new T.Bone(), x, y, z); who.add(b); return b; };
  const back = SPINE.map(p => bone(...p)), head = bone(...HEAD), tail = bone(-.08, -1.32), legs = [];
  for (const L of [FRONT, BACK]) for (const s of [-1, 1]) legs.push({ L, s, parts: [bone(...L.a, s * L.x), bone(...L.b, s * L.x), bone(...L.c, s * L.x), bone(...L.d, s * L.x)] });
  who.updateMatrixWorld(true); const body = new T.SkinnedMesh(grown ||= unpack(), fur); body.frustumCulled = false; who.add(body);
  body.bind(new T.Skeleton([...back, head, tail, ...legs.flatMap(l => l.parts)]));

  const skull = new T.Group(); skull.scale.setScalar(.84); head.add(skull);
  // Ears: broad, with rounded tips
  const earShape = h => (x, y, z) => { const t = min(.999, (y + h / 2) / h), k = Math.pow(1 - t * t, .72) / (1 - t); return [x * k, y, z * k]; };
  const innerGeo = paint(new T.ConeGeometry(.25, .74, 20, 10), earShape(.74), () => FUR.cream);
  const earGeo = paint(new T.ConeGeometry(.34, .95, 28, 12), earShape(.95), earFur);
  const ears = [-1, 1].map(s => { const g = at(new T.Group(), s * .64, .52, -.02); g.rotation.set(-.04, s * .3, -s * .38); g.scale.setScalar(1); g.add(mesh(earGeo, fur, 0, .3, 0, 1, 1, .42), mesh(innerGeo, inner, 0, .24, .1, 1, 1, .32)); skull.add(g); return g; });
  // Black shades: rounded lenses in a frame, a bridge, arms back to the ears and a glint
  const soft = v => Math.sign(v) * Math.pow(abs(v), .5), lensGeo = sphere(32, 22); { const P = lensGeo.attributes.position; for (let i = 0; i < P.count; i++) { const y = soft(P.getY(i)); P.setXYZ(i, soft(P.getX(i)) * (1 + y * .1), y, P.getZ(i)); } lensGeo.computeVertexNormals(); }
  const shades = at(new T.Group(), 0, .08, 0); skull.add(shades);
  for (const s of [-1, 1]) {
    const g = at(new T.Group(), s * .42, 0, .87); g.rotation.set(-.06, s * .34, -s * .05); g.add(mesh(lensGeo, frame, 0, 0, 0, .37, .25, .06), mesh(lensGeo, lens, 0, -.012, .03, .315, .2, .055));
    const glint = mesh(new T.CapsuleGeometry(.018, .13, 4, 8), shine, -.14, .05, .09); glint.rotation.z = -.6; g.add(glint); shades.add(g);
    const bar = mesh(new T.CylinderGeometry(.03, .026, .6, 10), frame, s * .875, .05, .56); bar.rotation.set(PI / 2, 0, s * .4); shades.add(bar);
  }
  { const b = mesh(new T.CylinderGeometry(.04, .04, .2, 12), frame, 0, .07, .95); b.rotation.z = PI / 2; shades.add(b); }
  shades.position.z = -.02; shades.scale.setScalar(1.06);
  // Wisps of pale fur inside the ears
  const wisp = new T.ConeGeometry(.02, .34, 6); ears.forEach((g, n) => [-.1, -.03, .04].forEach((x, i) => { const w = mesh(wisp, pale, (n ? 1 : -1) * x, .1 + i * .025, .15); w.rotation.set(.12, 0, (n ? -1 : 1) * (x * 2.4 + .1)); g.add(w); }));
  // Amber eyes behind the lenses, nose, whiskers and mouth
  for (const s of [-1, 1]) skull.add(mesh(ball, amber, s * .4, .06, .66, .17, .16, .12), mesh(ball, dark, s * .41, .06, .765, .06, .12, .025));
  const face = new T.Group(); skull.add(face); face.add(mesh(ball, pink, 0, -.185, .965, .085, .055, .045));
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const w = mesh(new T.CylinderGeometry(.008, .004, .8, 6), shine, s * .62, -.29 + k * .055, .86); w.rotation.set(0, s * .5, PI / 2 + s * k * .16); face.add(w); }
  const smile = new T.Group(); for (const s of [-1, 1]) { const m = mesh(new T.TorusGeometry(.075, .012, 8, 18, PI), rimEye, s * .075, -.345, .975); m.rotation.z = PI; m.rotation.x = .1; smile.add(m); } smile.add(mesh(new T.CylinderGeometry(.011, .011, .1, 8), rimEye, 0, -.285, .965));
  const laugh = mesh(ball, dark, 0, -.42, .915, .1, .09, .07); face.add(smile, laugh);
  fuse(smile); ears.forEach(g => fuse(g)); fuse(skull, [...ears, smile, laugh]);
  const shade = mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .16 }), 0, FLOOR, 0); shade.rotation.x = -PI / 2; const ground = new T.Group(); ground.add(shade); scene.add(ground);

  // Angles are measured in the side view: 0 points down, positive points forward
  const dir = (p, q) => Math.atan2(q[1] - p[1], p[0] - q[0]), gap = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]), go = (p, a, d) => [p[0] - cos(a) * d, p[1] + sin(a) * d];
  const swing = (v, a) => [v[0] * cos(a) - v[1] * sin(a), v[0] * sin(a) + v[1] * cos(a)], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q) => [p[0] + q[0], p[1] + q[1]], blend = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const put = (b, p, a, x, long = 1) => { b.position.set(x ?? b.position.x, p[0], p[1]); b.rotation.x = a; b.scale.y = long; };
  function pose() {
    const sit = max(0, cur.sit), dip = min(0, cur.sit), low = cur.low, drop = sit * .33 + low * .5;
    // The back: a chain from the hips to the head. Sitting curls it up; a play bow (dip) sends the chest down.
    const bend = [-sit * .72 - dip * .25, -sit * .82 - dip * .9, -sit * .52 - dip * .8], j = [[SPINE[0][0] - drop + cur.bob, SPINE[0][1] - sit * .1]];
    for (let i = 0; i < 2; i++) j.push(add(j[i], swing(sub(SPINE[i + 1], SPINE[i]), bend[i])));
    const top = add(j[2], swing(sub(HEAD, SPINE[2]), bend[2] * .55)); top[0] -= low * .22; top[1] += low * .06;
    back.forEach((b, i) => { put(b, j[i], bend[i], cur.sway * (i - 1) * -.5); b.rotation.z = cur.sway * (1 - i) * .5; b.scale.set(cur.puff, 1, 1); });
    put(head, top, cur.hx); head.rotation.y = cur.hy; head.rotation.z = cur.hz;
    put(tail, add(j[0], swing([-.08 - SPINE[0][0], -1.32 - SPINE[0][1]], bend[0])), bend[0]);
    legs.forEach(({ L, s, parts }, n) => {
      const front = n < 2, f = cur['f' + n], k = cur['k' + n], b0 = front ? 2 : 0, root = add(j[b0], swing(sub(L.a, SPINE[b0]), bend[b0])), full = gap(L.a, L.b) + gap(L.b, L.c), foot = sub(L.d, L.c);
      const air = step(.55, 1.05, abs(f)), long = full + gap(L.c, L.d);
      // Where the paw goes: on the floor under him, or reaching out through the air
      const rest = front ? (sit ? root[1] * min(1, sit) + L.d[1] * (1 - min(1, sit)) + sit * .1 : L.d[1]) + low * .3 - dip * .5 : L.d[1] + sit * .42 + low * .3;
      const floor = [L.d[0] + k * (front ? .32 : .24), rest + sin(f) * .8], sky = go(root, f, long * (.98 - max(0, k) * .2)); if (k > .9 && front) sky[0] += (k - .9) * .3;
      let paw = blend(floor, sky, air), tilt = (front ? -k * .9 : min(0, f) * .5 - k * .45 + (sit + low) * .8) * (1 - air) + air * (f - .7);
      let heel = sub(paw, swing(foot, -tilt)), d = gap(root, heel), stretch = max(1, min(1.45, d / (full * .995))); const A = gap(L.a, L.b) * stretch, C = gap(L.b, L.c) * stretch;
      if (d > A + C) { heel = blend(root, heel, (A + C) / d); d = A + C; paw = add(heel, swing(foot, -tilt)); }
      const line = dir(root, heel), at0 = Math.acos(max(-1, min(1, (A * A + d * d - C * C) / (2 * A * max(d, .05))))), up = line + (front ? -at0 : at0), knee = go(root, up, A), x = s * (L.x + (front ? -sit * .1 : sit * .16 + low * .06));
      const out = front ? air * step(1.2, 1.9, f) * s * (.5 + sin(f * 5) * .06) : 0; put(parts[0], root, -(up - dir(L.a, L.b)), x, stretch); put(parts[1], knee, -(dir(knee, heel) - dir(L.b, L.c)), x + out * .55, stretch); put(parts[2], heel, -tilt, x + out); put(parts[3], paw, air * (min(1.3, PI / 2 - f) - (front ? step(1.2, 1.9, f) * .55 : 0)) + k * .5 * (1 - air), x + out);
    });
  }

  // He keeps still when the phone asks for less motion, unless the owner has switched his walking on himself (set({ lively: true }))
  let lively = false; const less = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return less.matches && !lively; } }, cur = { ...REST };
  let move = 'idle', after = [], began = 0, last = 0, raf = 0, dead = false, gone = 0;
  const set = o => { if (o && 'lively' in o) { lively = !!o.lively; run(); } draw(performance.now()); }, turn = () => { cur.ry %= PI * 2; if (cur.ry > PI) cur.ry -= PI * 2; if (cur.ry < -PI) cur.ry += PI * 2; };
  function draw(ms) {
    const t = ms / 1000; if (move !== 'idle' && t - began > MOVES[move]) { move = after.shift() || 'idle'; began = t; turn(); }
    const want = { ...REST, ...(calm.matches ? (move === 'idle' ? {} : POSE[move](.35)) : POSE[move](t - began)) }, k = calm.matches ? 1 : 1 - Math.exp(-13.4 * max(0, t - last)); last = t; // the same glide at any frame rate
    if (move === 'walk') { while (want.ry - cur.ry > PI) cur.ry += PI * 2; while (want.ry - cur.ry < -PI) cur.ry -= PI * 2; } // turn the short way round
    const firm = move === 'walk' ? max(k, step(.1, .6, t - began)) : k; // once he is walking, the paws follow the step exactly
    for (const p in cur) cur[p] += (want[p] - cur[p]) * (STEP.has(p) ? firm : k);
    const tt = calm.matches ? 0 : t, up = max(0, cur.sit);
    who.position.set(cur.x, cur.y, 0); who.rotation.set(0, cur.ry, cur.rz); pose();
    tail.rotation.z = sin(tt * (move === 'sleep' ? 1 : /idle|think|talk/.test(move) ? 3 : 7)) * .3;
    ears.forEach((g, n) => { g.rotation.z = (n ? -.38 : .38) + (tt % 5.3 < .22 && tt % 2 < 1 === !!n ? sin(tt * 40) * .1 : 0); });
    laugh.visible = (move === 'talk' ? want.open : cur.open) > .5; smile.visible = !laugh.visible;
    const s = 1 - cur.y * .3; ground.rotation.y = cur.ry; ground.position.x = cur.x; shade.scale.set(s * 1.05, s * (1.75 - up * .45), 1); shade.position.z = -up * .15; R.render(scene, cam);
  }
  function loop(ms) { raf = 0; if (dead || document.hidden || !canvas.isConnected || canvas.closest('[hidden]')) return; if (ms / 1000 - last > (ms / 1000 - began < .7 ? .012 : CALM[move] || .012)) draw(ms); if (!calm.matches || move !== 'idle') raf = requestAnimationFrame(loop); }
  const run = () => { if (!raf && !dead) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => run());
  // Phones drop 3D pictures to save memory, mostly in the background. Wait for the picture to come back, and give up only if it doesn't while he is on screen.
  const giveUp = () => { if (!dead) return; if (document.hidden) { gone = setTimeout(giveUp, 4000); return; } opts.onlost?.(); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; clearTimeout(gone); gone = setTimeout(giveUp, 4000); });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(gone); dead = false; run(); });
  set(); run();
  return { set, run, rest() { if (move === 'walk' || move === 'talk') { move = 'idle'; began = performance.now() / 1000; run(); } }, walk(a, v = 2.7) { heading = a; pace = v; after = []; if (move !== 'walk') { move = 'walk'; began = performance.now() / 1000; } run(); }, play(m) { if (!MOVES[m]) return 0; after = m === 'sleep' && !calm.matches ? NAP.slice() : [m]; const ms = after.reduce((n, x) => n + MOVES[x], 0) * 1000; move = after.shift(); began = performance.now() / 1000; turn(); run(); return ms; }, get move() { return move; } };
}
