// Cattings, a brown tabby and white cat, modelled on the owner's own cat. LOCKED: this folder stands alone and design changes must not touch it. See README.md here.
// Round build (design D7), short fur (texture A2), on all fours, in black shades: all chosen by the owner.
import * as T from './three.js';

export const MOVES = { wave: 3, dance: 8, jump: 1.8, spin: 1.8, cheer: 2.8, think: 3.4, sleep: 7, walk: 60, talk: 60 };
const { sin, cos, PI, abs, max, min } = Math;
// Pose: place and turn of the whole cat; sit and low (lying) from 0 to 1; hx, hy, hz turn the head;
// f, k: how far each leg swings forward and how much it bends, in the order front left, front right, back left, back right.
const REST = { x: 0, y: 0, ry: .62, rz: 0, puff: 1, sit: 0, low: 0, hx: 0, hy: 0, hz: 0, open: 0, f0: 0, f1: 0, f2: 0, f3: 0, k0: 0, k1: 0, k2: 0, k3: 0 };
const breathe = t => 1 + sin(t * 1.8) * .012;

let heading = 0; // direction of travel: 0 faces the viewer, positive turns right
// A cat's walk moves one foot at a time: back left, front left, back right, front right
const gait = (t, speed, reach) => { const o = {}; [.25, .75, 0, .5].forEach((at, n) => { const p = (t * speed - at) * PI * 2; o['f' + n] = sin(p) * reach; o['k' + n] = max(0, cos(p)) * reach * 1.7; }); return o; };
// Each move returns the parts of the pose it changes at time t (seconds).
const POSE = {
  idle: t => ({ puff: breathe(t), ry: .62 + sin(t * .3) * .12, hy: -.35 + sin(t * .45) * .4, hx: sin(t * .7) * .05, hz: sin(t * .5) * .05 }),
  walk: t => ({ ry: heading, ...gait(t, 1.5, .5), y: abs(sin(t * 1.5 * PI * 2)) * .035, rz: sin(t * 1.5 * PI * 2) * .025, hx: sin(t * 3 * PI * 2) * .025 }),
  wave: t => ({ sit: 1, ry: .3, hy: -.2, hz: -.1, f1: 1.75 + sin(t * 10) * .3, k1: -.25 + sin(t * 10 + .6) * .35, open: 1 }),
  dance: t => {
    const b = t * PI * 2.1, up = abs(sin(b));
    if (t < 2.8) return { ry: .5 + sin(b / 2) * .45, x: sin(b / 2) * .18, y: up * .1, rz: sin(b) * .08, f0: max(0, sin(b)) * .9, k0: max(0, sin(b)) * 1.1, f1: max(0, -sin(b)) * .9, k1: max(0, -sin(b)) * 1.1, hz: sin(b) * .2, open: 1 };
    if (t < 4.4) return { ry: .62 + (t - 2.8) / 1.6 * PI * 4, y: up * .12, ...gait(t, 2.6, .5), open: 1 };
    if (t < 6.4) return { sit: 1.12, ry: .3, y: up * .08, f0: 1.7 + sin(b) * .45, f1: 1.7 - sin(b) * .45, k0: .3, k1: .3, hz: sin(b) * .18, open: 1 };
    return { ry: .75 + sin(b) * .3, x: sin(b) * .1, sit: -.3, f0: .5, f1: .5, hx: -.15, hz: sin(b) * .12, open: 1 };
  },
  jump: t => { const p = t % .9, u = max(0, min(1, (p - .22) / .5)), up = sin(u * PI), dip = p < .22 ? sin(p / .22 * PI) : p > .74 ? sin((p - .74) / .16 * PI) * .7 : 0; return { y: up * .75, low: dip * .45, f0: up * .9, f1: up * .9, f2: -up * .8, f3: -up * .8, k0: up * .3, k1: up * .3, k2: up * .3, k3: up * .3, open: up > .2 ? 1 : 0 }; },
  spin: t => ({ ry: .62 + t / 1.8 * PI * 4, y: abs(sin(t * 7)) * .08, ...gait(t, 2.6, .5), open: 1 }),
  cheer: t => ({ sit: 1.15, ry: .25, y: abs(sin(t * 8)) * .12, f0: 2.15 + sin(t * 16) * .15, f1: 2.15 - sin(t * 16) * .15, k0: -.2, k1: -.2, hx: -.12, open: 1 }),
  talk: t => ({ sit: 1, ry: .32 + sin(t * .8) * .1, puff: breathe(t), hy: -.2 + sin(t * 1.1) * .18, hx: sin(t * 3.1) * .05, hz: sin(t * 1.7) * .07, f1: max(0, sin(t * 1.3)) * (.8 + sin(t * 4.3) * .25), k1: max(0, sin(t * 1.3)) * .7, open: sin(t * 15) + sin(t * 6.3) * .7 > 0 ? 1 : 0 }),
  think: t => ({ sit: 1, ry: .45, hy: .2, hz: .2, hx: -.16 + sin(t * 2) * .03, f1: 1.15, k1: 1.5 }),
  sleep: t => ({ low: 1, ry: .75, puff: 1 + sin(t * 1.5) * .025, hx: .3, hz: .14, hy: -.25 }),
};

// The coat is painted onto the shapes point by point. Colors are kept as [r, g, b].
const hex = c => { const o = new T.Color(c); return [o.r, o.g, o.b]; };
const FUR = { base: hex('#7f6b57'), grey: hex('#665d54'), dark: hex('#2b231d'), tan: hex('#ab8664'), cream: hex('#d3bda3'), white: hex('#f7f2ea') };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), step = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const near = (v, at, w) => 1 - step(w * .45, w, abs(v - at)); // 1 on a stripe, fading to 0 at its edge
const ink = (c, k) => mix(c, FUR.dark, min(1, k));
function paint(geo, shape, color) { // shape moves each point, color says what fur grows there
  const P = geo.attributes.position, out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const q = shape(P.getX(i), P.getY(i), P.getZ(i)); out.set(color(P.getX(i), P.getY(i), P.getZ(i)), i * 3); P.setXYZ(i, ...q); }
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
  const w = max(step(-.3, -.42, y + ax * .22) * step(.05, .4, z), near(x, .115, .06) * step(.18, .02, y) * step(.5, .7, z), step(-.72, -.85, y));
  return mix(c, FUR.white, w);
}
const earFur = (x, y) => mix(mix(FUR.base, FUR.grey, .4), FUR.dark, step(.1, .4, y) * .55);

function bodyFur(x, y, z) { // z runs from the hips (-1) to the chest (1)
  const ax = abs(x); let c = mix(FUR.base, FUR.grey, step(-.1, .7, y) * .55 + step(-.2, -.8, z) * .25), k = 0;
  for (const a of [-.86, -.62, -.38, -.14, .1, .34, .58]) k = max(k, near(z, a + sin(y * 5 + a * 6) * .035 + y * .07, .072)); // bands down the sides
  c = ink(c, k * step(-.5, -.1, y) * (.55 + sin(z * 9 + y * 7) * .2)); c = ink(c, near(ax, 0, .13) * step(.3, .7, y) * .85); // line along the spine
  return mix(c, FUR.white, max(step(-.5, -.66, y + ax * .1), step(.62, .8, z - y * .35 - ax * .25)));
}
const neckFur = (x, y, z) => mix(ink(mix(FUR.base, FUR.grey, .3), near(y, .25, .12) * .6), FUR.white, step(-.05, .25, z - y * .4 - abs(x) * .3));
// Legs: dark bands above, white socks below
const legFur = (sock, gap) => (x, y, z) => mix(ink(mix(FUR.base, FUR.grey, .4), near(((y + 9) % gap) / gap, .5, .34) * .75), FUR.white, step(sock + .05, sock - .05, y));
const hipFur = (x, y, z) => mix(ink(mix(FUR.base, FUR.grey, .45), max(near(y, .45 - z * .3, .11), near(y, .05 - z * .3, .11), near(y, -.35 - z * .3, .11)) * .65), FUR.white, step(-.7, -.9, y));

export function createAvatar(canvas, opts = {}) {
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  R.setPixelRatio(min(devicePixelRatio || 1, 2)); R.setSize(260, 300, false);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 260 / 300, .1, 50); cam.position.set(0, 1.9, 10.4); cam.lookAt(0, -.15, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0xa89c90, 2.1));
  const key = new T.DirectionalLight(0xfff8ee, 2.2); key.position.set(3, 5, 6); const rim = new T.DirectionalLight(0xfff4e6, 2.4); rim.position.set(-4, 4, -3); const rim2 = new T.DirectionalLight(0xfff4e6, 2.4); rim2.position.set(4, 2, -4); scene.add(key, rim, rim2);

  const std = (c, rough = .5) => new T.MeshStandardMaterial({ color: c, roughness: rough });
  // Fur: painted colors plus fine hairs, drawn as short streaks along the given direction
  const furry = along => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }); m.customProgramCacheKey = () => along; m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHair;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHair = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vHair;
float hash3(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float hair(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat lum = diffuseColor.g; float h = hair(vHair * ${along} + 40.) * .65 + hair(vHair * ${along} * 2. + 80.) * .35; diffuseColor.rgb *= mix(vec3(mix(1., mix(.55, 1.45, h), 1.)), vec3(mix(1., mix(.88, 1.1, h), 1.)), smoothstep(.4, .8, lum));`);
  }; return m; };
  const fur = furry('vec3(46., 13., 46.)'), flank = furry('vec3(46., 40., 14.)');
  const pale = std('#f7f2ea', .85), dark = std('#120d0a', .18), rimEye = std('#2b1f18', .6), shine = std('#ffffff', .4), pink = std('#c97f76', .5), inner = std('#c99f90', .85), lens = std('#050506', .1), frame = std('#0b0b0d', .35);
  const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
  const ball = new T.SphereGeometry(1, 40, 28), who = new T.Group(); scene.add(who);
  const at = (g, x, y, z) => { g.position.set(x, y, z); return g; }, plain = (x, y, z) => [x, y, z], sphere = (a = 60, b = 44) => new T.SphereGeometry(1, a, b);

  // The torso tips up from the hips to sit. It carries the head and the front legs.
  const HIP = [0, -.8, -.82], torso = at(new T.Group(), ...HIP), trunk = new T.Group(); who.add(torso); torso.add(trunk);
  trunk.add(mesh(paint(sphere(150, 110), (x, y, z) => { const k = 1 + .1 * step(.1, -.6, z) - .06 * step(.3, 1, z); return [x * k, y * k, z]; }, bodyFur), flank, 0, .3, .62, .86, .75, 1.28));
  trunk.add(mesh(paint(sphere(), plain, neckFur), fur, 0, .55, 1.5, .62, .66, .5));
  const tail = at(new T.Group(), 0, .62, -.52); tail.add(mesh(paint(sphere(40, 28), plain, (x, y) => mix(FUR.grey, FUR.dark, .35 + step(-.1, .6, y) * .5)), fur, 0, .1, -.06, .14, .21, .15)); trunk.add(tail);

  const head = at(new T.Group(), 0, 1.12, 1.88); head.scale.setScalar(.84); torso.add(head);
  head.add(mesh(paint(sphere(150, 110), (x, y, z) => [x * (1 - .06 * step(-.05, -.95, y) - .06 * step(.3, 1, y)), y, z * (1 + .05 * step(.1, -.5, y))], headFur), fur, 0, 0, 0, 1.1, .85, .86));
  // Ears: broad, with rounded tips
  const earShape = h => (x, y, z) => { const t = min(.999, (y + h / 2) / h), k = Math.pow(1 - t * t, .72) / (1 - t); return [x * k, y, z * k]; };
  const innerGeo = paint(new T.ConeGeometry(.25, .74, 32, 14), earShape(.74), () => FUR.cream);
  const earGeo = paint(new T.ConeGeometry(.34, .95, 40, 16), earShape(.95), earFur);
  const ears = [-1, 1].map(s => { const g = at(new T.Group(), s * .66, .53, -.02); g.rotation.set(-.04, s * .3, -s * .38); g.scale.setScalar(.85); g.add(mesh(earGeo, fur, 0, .3, 0, 1, 1, .42), mesh(innerGeo, inner, 0, .24, .1, 1, 1, .32)); head.add(g); return g; });
  // Black shades: rounded lenses in a frame, a bridge, arms back to the ears and a glint
  const soft = v => Math.sign(v) * Math.pow(abs(v), .5), lensGeo = sphere(48, 32); { const P = lensGeo.attributes.position; for (let i = 0; i < P.count; i++) { const y = soft(P.getY(i)); P.setXYZ(i, soft(P.getX(i)) * (1 + y * .1), y, P.getZ(i)); } lensGeo.computeVertexNormals(); }
  const shades = at(new T.Group(), 0, .08, 0); head.add(shades);
  for (const s of [-1, 1]) {
    const g = at(new T.Group(), s * .42, 0, .87); g.rotation.set(-.06, s * .34, -s * .05); g.add(mesh(lensGeo, frame, 0, 0, 0, .37, .25, .06), mesh(lensGeo, lens, 0, -.012, .03, .315, .2, .055));
    const glint = mesh(new T.CapsuleGeometry(.018, .13, 4, 8), shine, -.14, .05, .09); glint.rotation.z = -.6; g.add(glint); shades.add(g);
    const bar = mesh(new T.CylinderGeometry(.035, .035, .8, 10), frame, s * .99, .06, .44); bar.rotation.set(PI / 2, 0, s * .5); shades.add(bar);
  }
  { const b = mesh(new T.CylinderGeometry(.04, .04, .2, 12), frame, 0, .07, .95); b.rotation.z = PI / 2; shades.add(b); }
  // Nose bridge, muzzle, pink nose, whiskers and mouth
  const bridge = paint(new T.SphereGeometry(1, 60, 40), (x, y, z) => [x, y, z], (x, y) => mix(mix(FUR.tan, FUR.base, step(0, .9, y)), FUR.white, step(.42, .6, x)));
  const face = new T.Group(); face.scale.set(1.15, .98, 1); head.add(face);
  face.add(mesh(bridge, fur, 0, -.08, .76, .13, .27, .15), mesh(ball, pale, -.125, -.31, .8, .185, .14, .15), mesh(ball, pale, .125, -.31, .8, .185, .14, .15), mesh(ball, pale, 0, -.43, .72, .17, .12, .14), mesh(ball, pink, 0, -.215, .925, .08, .05, .045));
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const w = mesh(new T.CylinderGeometry(.008, .004, .74, 6), shine, s * .64, -.3 + k * .06, .82); w.rotation.set(0, s * .45, PI / 2 + s * k * .16); face.add(w); }
  const smile = new T.Group(); for (const s of [-1, 1]) { const m = mesh(new T.TorusGeometry(.065, .013, 8, 18, PI), rimEye, s * .065, -.315, .945); m.rotation.z = PI; smile.add(m); }
  const laugh = mesh(ball, dark, 0, -.38, .92, .085, .085, .05); face.add(smile, laugh);

  // Legs: hip or shoulder, knee, paw. Back legs also have a round thigh.
  const upper = paint(new T.CapsuleGeometry(.2, .32, 10, 28, 40), plain, legFur(-9, .17)), lower = paint(new T.CapsuleGeometry(.15, .3, 10, 28, 40), plain, legFur(.06, .15)), thigh = paint(sphere(), plain, hipFur), toe = new T.CapsuleGeometry(.008, .07, 3, 6);
  const legs = [[-.44, .1, 1.36, torso], [.44, .1, 1.36, torso], [-.5, -.8, -.82, who], [.5, -.8, -.82, who]].map(([x, y, z, on], n) => {
    const hip = at(new T.Group(), x, y, z), knee = at(new T.Group(), 0, -.36, 0), paw = at(new T.Group(), 0, -.37, .07);
    paw.add(mesh(ball, pale, 0, 0, 0, .185, .125, .24)); for (const s of [-1, 1]) paw.add(mesh(toe, rimEye, s * .06, .0, .222, 1, .8, 1));
    hip.add(mesh(upper, fur, 0, -.12, 0), knee); knee.add(mesh(lower, fur, 0, -.14, 0), paw); if (n > 1) hip.add(mesh(thigh, fur, Math.sign(x) * .12, .02, .06, .3, .5, .44)); on.add(hip); return { hip, knee, paw, y };
  });
  const shade = mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .16 }), 0, -1.64, 0); shade.rotation.x = -PI / 2; const ground = new T.Group(); ground.add(shade); scene.add(ground);

  const calm = matchMedia('(prefers-reduced-motion: reduce)'), cur = { ...REST };
  let move = 'idle', began = 0, last = 0, raf = 0, dead = false;
  const set = () => draw(performance.now()), turn = () => { cur.ry %= PI * 2; if (cur.ry > PI) cur.ry -= PI * 2; if (cur.ry < -PI) cur.ry += PI * 2; };
  function draw(ms) {
    const t = ms / 1000; if (move !== 'idle' && t - began > MOVES[move]) { move = 'idle'; began = t; turn(); }
    const want = { ...REST, ...(calm.matches ? (move === 'idle' ? {} : POSE[move](.35)) : POSE[move](t - began)) }, k = calm.matches ? 1 : min(1, (t - last) * 12); last = t;
    if (move === 'walk') { while (want.ry - cur.ry > PI) cur.ry += PI * 2; while (want.ry - cur.ry < -PI) cur.ry -= PI * 2; } // turn the short way round
    for (const p in cur) cur[p] += (want[p] - cur[p]) * k;
    const tt = calm.matches ? 0 : t, sit = cur.sit, up = max(0, sit), tip = sit * .62, sink = up * .34, low = cur.low;
    who.position.set(cur.x, cur.y - low * .52, 0); who.rotation.set(0, cur.ry, cur.rz);
    torso.position.y = HIP[1] - sink; torso.rotation.x = -tip; trunk.scale.set(cur.puff, cur.puff, 1);
    legs.forEach((l, n) => {
      const f = cur['f' + n], b = cur['k' + n], front = n < 2, raised = min(1, max(0, f - .3));
      // Sitting: front legs stay upright and reach the floor, back legs fold under
      l.hip.rotation.x = front ? tip - f - low * .9 : -f - up * 1.35 - low * .9; l.knee.rotation.x = b + (front ? low * .9 : up * 1.35 + low * .9);
      l.hip.scale.y = front ? (1 + max(-.3, sit) * .5 * (1 - raised * .5)) * (1 - low * .5) : 1 - low * .5;
      if (!front) l.hip.position.y = l.y - sink; l.paw.rotation.x = front ? -b * .4 : -b * .5;
    });
    head.rotation.set(tip + cur.hx, cur.hy, cur.hz); head.position.y = 1.12 - low * .3; head.position.z = 1.88 - up * .22;
    tail.rotation.z = sin(tt * (move === 'sleep' ? 1 : /idle|think|talk/.test(move) ? 3 : 7)) * .25; tail.rotation.x = -.35 + tip;
    ears.forEach((g, n) => { g.rotation.z = (n ? -.38 : .38) + (tt % 5.3 < .22 && tt % 2 < 1 === !!n ? sin(tt * 40) * .1 : 0); });
    laugh.visible = (move === 'talk' ? want.open : cur.open) > .5; smile.visible = !laugh.visible;
    const s = 1 - cur.y * .3; ground.rotation.y = cur.ry; ground.position.x = cur.x; shade.scale.set(s * 1.05, s * (1.75 - up * .35), 1); shade.position.z = -up * .1; R.render(scene, cam);
  }
  function loop(ms) { raf = 0; if (dead || document.hidden || !canvas.isConnected || canvas.closest('[hidden]')) return; if (move !== 'idle' || ms / 1000 - last > .03) draw(ms); if (!calm.matches || move !== 'idle') raf = requestAnimationFrame(loop); }
  const run = () => { if (!raf && !dead) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', run);
  canvas.addEventListener('webglcontextlost', () => { dead = true; opts.onlost?.(); });
  set(); run();
  return { set, run, rest() { if (move === 'walk' || move === 'talk') { move = 'idle'; began = performance.now() / 1000; run(); } }, walk(a) { heading = a; move = 'walk'; began = performance.now() / 1000; run(); }, play(m) { if (!MOVES[m]) return 0; move = m; began = performance.now() / 1000; turn(); run(); return MOVES[m] * 1000; }, get move() { return move; } };
}
