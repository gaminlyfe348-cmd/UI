// Sculpts Cattings' body and saves it as cat/body.js. Run: npm run sculpt-cat (only at the owner's request; then npm run lock-cat).
import { writeFileSync } from 'node:fs';
import * as T from '../cat/three.js';
import { FUR, mix, step, near, ink, BONES, LIMB, HEAD, FRONT, BACK } from '../cat/coat.js';
const { sin, abs, max, min } = Math;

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
  c = ink(c, k * step(-.5, -.1, y) * (.55 + sin(z * 9 + y * 7) * .2) * step(-1, -.72, z)); c = ink(c, near(ax, 0, .13) * step(.3, .7, y) * .85); // line along the spine
  return mix(c, FUR.white, max(step(-.5, -.66, y + ax * .1), step(.62, .8, z - y * .35 - ax * .25)));
}
const neckFur = (x, y, z) => mix(ink(mix(FUR.base, FUR.grey, .3), near(y, .25, .12) * .6), FUR.white, step(-.05, .25, z - y * .4 - abs(x) * .3));
// Legs: dark bands above, white socks below. sock is the height where the white starts.
const legFur = (y, z, sock) => mix(ink(mix(FUR.base, FUR.grey, .4), near(((y - z * .25 + 9) % .17) / .17, .5, .34) * .72), FUR.white, step(sock + .05, sock - .05, y + z * .1));

// Soft shapes that melt into each other: [bone, blend, coat, 'e', center, radii] or [bone, blend, coat, 'c', from, to, radius at each end]
const SHAPES = [
  [1, 0, 'body', 'e', [0, -.56, -.2], [.93, .78, 1.12]], [0, .3, 'body', 'e', [0, -.5, -.84], [.82, .76, .66]], [2, .3, 'body', 'e', [0, -.48, .5], [.76, .74, .62]],
  [2, .22, 'neck', 'c', [0, -.25, .62], [0, .14, .92], .52, .5], [4, .1, 'tail', 'c', [0, -.08, -1.32], [0, .05, -1.5], .15, .115],
  [3, .1, 'head', 'e', [0, HEAD[0], HEAD[1]], [.915, .7, .7]],
];
for (const s of [-1, 1]) {
  SHAPES.push([3, .16, 'head', 'e', [s * .48, .09, 1.22], [.45, .35, .42]], [3, .05, 'white', 'e', [s * .115, .058, 1.72], [.165, .125, .15]], [3, .14, 'ear', 'e', [s * .53, .8, 1.03], [.24, .2, .14]]);
  [FRONT, BACK].forEach((L, back) => {
    const n = BONES + (back * 2 + (s > 0 ? 1 : 0)) * LIMB, p = ([y, z]) => [s * L.x, y, z], [py, pz] = L.d;
    if (back) SHAPES.push([n, .14, 'hip', 'e', [s * .52, -.82, -.7], [.32, .46, .46]], [n + 1, .1, 'back', 'c', p(L.b), p(L.c), .2, .12]);
    else SHAPES.push([n, .16, 'front', 'e', [s * .44, -.76, .5], [.26, .42, .31]], [n + 1, .1, 'front', 'c', p(L.b), p(L.c), .175, .14]);
    SHAPES.push([n + 2, .06, back ? 'back' : 'front', 'c', p(L.c), p([py + .03, pz - .02]), back ? .115 : .135, .13], [n + 3, .06, 'white', 'e', [s * L.x, py, pz + .02], [.175, .11, .2]]);
    [-.115, -.04, .04, .115].forEach((tx, i) => SHAPES.push([n + 3, .025, 'white', 'e', [s * L.x + tx, py - .02, pz + (i % 3 ? .2 : .165)], [.052, .085, .085]]));
  });
}
SHAPES.push([3, .09, 'bridge', 'c', [0, .36, 1.66], [0, .15, 1.76], .1, .075], [3, .06, 'white', 'e', [0, -.05, 1.63], [.16, .1, .13]]); // nose bridge and chin
const reach = (o, x, y, z) => { // distance from a point to one shape
  if (o[3] === 'e') { const [cx, cy, cz] = o[4], [a, b, c] = o[5]; x -= cx; y -= cy; z -= cz; const k = Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)), g = Math.sqrt(x * x / (a ** 4) + y * y / (b ** 4) + z * z / (c ** 4)); return g ? k * (k - 1) / g : -min(a, b, c); }
  const p = o[4], q = o[5], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; x -= p[0]; y -= p[1]; z -= p[2];
  const h = max(0, min(1, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz))); x -= h * dx; y -= h * dy; z -= h * dz; return Math.sqrt(x * x + y * y + z * z) - o[6] - (o[7] - o[6]) * h;
};
function skinAt(x, y, z) { let d = 9; for (const o of SHAPES) { const e = reach(o, x, y, z), k = o[1]; if (e > d + k) continue; const h = max(0, 1 - abs(d - e) / (k || 1e-6)); d = min(d, e) - h * h * k * .25; } return d; }

// Grows the skin: finds where skinAt is zero on a fine grid (surface nets), then paints it and ties each point to the bones near it
function growBody() {
  const H = .031, lo = [-1.147, -1.7, -1.8], N = [75, 96, 125], [nx, ny, nz] = N, val = new Float32Array(nx * ny * nz).fill(NaN), B = 4, id = (i, j, k) => i + nx * (j + ny * k);
  const get = (i, j, k) => { const a = id(i, j, k); if (val[a] === val[a]) return val[a]; const d = skinAt(lo[0] + i * H, lo[1] + j * H, lo[2] + k * H); val[id(nx - 1 - i, j, k)] = d; return val[a] = d; }; // left and right match
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  for (let K = 0; K < nz - 1; K += B) for (let J = 0; J < ny - 1; J += B) for (let I = 0; I < nx - 1; I += B) {
    if (abs(skinAt(lo[0] + (I + 2) * H, lo[1] + (J + 2) * H, lo[2] + (K + 2) * H)) > H * 6.5) continue;
    for (let k = K; k < min(K + B, nz - 1); k++) for (let j = J; j < min(J + B, ny - 1); j++) for (let i = I; i < min(I + B, nx - 1); i++) {
      const c = []; let m = 0; for (let n = 0; n < 8; n++) { c.push(get(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2))); if (c[n] < 0) m |= 1 << n; } if (!m || m === 255) continue;
      let x = 0, y = 0, z = 0, w = 0;
      for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (a === b || (c[a] < 0) === (c[b] < 0)) continue; const u = c[a] / (c[a] - c[b]); x += (a & 1) + (bit === 1 ? u : 0); y += (a >> 1 & 1) + (bit === 2 ? u : 0); z += (a >> 2) + (bit === 4 ? u : 0); w++; }
      cell[id(i, j, k)] = pos.length / 3; pos.push(lo[0] + (i + x / w) * H, lo[1] + (j + y / w) * H, lo[2] + (k + z / w) * H);
    }
  }
  const quad = (a, b, c, d, flip) => { if (min(a, b, c, d) < 0) return; flip ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    if (cell[id(i, j, k)] < 0) continue; const v = val[id(i, j, k)] < 0, c = (a, b, d) => cell[id(i - a, j - b, k - d)];
    if (v !== val[id(i + 1, j, k)] < 0) quad(c(0, 0, 0), c(0, 1, 0), c(0, 1, 1), c(0, 0, 1), v);
    if (v !== val[id(i, j + 1, k)] < 0) quad(c(0, 0, 0), c(0, 0, 1), c(1, 0, 1), c(1, 0, 0), v);
    if (v !== val[id(i, j, k + 1)] < 0) quad(c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0), v);
  }
  const g = new T.BufferGeometry(), P = new T.BufferAttribute(new Float32Array(pos), 3), count = P.count; g.setAttribute('position', P); g.setIndex(tri); g.computeVertexNormals();
  const NN = g.attributes.normal, col = new Float32Array(count * 3), flow = new Float32Array(count), si = new Uint8Array(count * 4), sw = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), bone = new Float32Array(BONES + 4 * LIMB), coat = {}; let trunk = 0;
    for (const o of SHAPES) { const d = max(0, reach(o, x, y, z)), w = Math.exp(-d / (o[0] === 3 ? .09 : .065)), c = Math.exp(-d / .025); if (o[0] < 3) trunk = max(trunk, w); else bone[o[0]] = max(bone[o[0]], w); coat[o[2]] = max(coat[o[2]] || 0, c); }
    const hips = step(-.25, -.95, z), chest = step(-.2, .55, z); bone[0] = trunk * hips; bone[2] = trunk * chest * (1 - hips); bone[1] = trunk - bone[0] - bone[2]; // the back bends smoothly
    const top = [...bone.keys()].sort((a, b) => bone[b] - bone[a]).slice(0, 4), sum = top.reduce((n, b) => n + bone[b], 0); top.forEach((b, n) => { si[i * 4 + n] = b; sw[i * 4 + n] = bone[b] / sum; });
    let hx = x / .915, hy = (y - HEAD[0]) / .7, hz = (z - HEAD[1]) / .7; const hl = Math.hypot(hx, hy, hz) || 1; let c = [0, 0, 0], all = 0;
    for (const n in coat) { const w = coat[n], f = n === 'head' ? headFur(hx / hl, hy / hl, hz / hl) : n === 'body' ? bodyFur(x / .86, (y + .5) / .75, (z + .2) / 1.28) : n === 'neck' ? neckFur(x / .62, (y + .1) / .66, (z - .75) / .5) : n === 'tail' ? mix(FUR.grey, FUR.dark, .35 + step(-.1, .1, y) * .4)
      : n === 'ear' ? earFur(0, .05) : n === 'bridge' ? mix(mix(FUR.tan, FUR.base, step(.2, .5, y)), FUR.white, step(.03, .06, x)) : n === 'hip' ? legFur(y * .8, z, -1.2) : n === 'front' ? legFur(y, z, -1.3) : n === 'back' ? legFur(y, z, -1.24) : FUR.white; c = c.map((v, k) => v + f[k] * w); all += w; }
    // Soft shadow in the folds, where the skin just above a point is crowded by other parts
    let ao = 0; for (const h of [.06, .14, .28]) ao += max(0, h - skinAt(x + NN.getX(i) * h, y + NN.getY(i) * h, z + NN.getZ(i) * h)) / h; const lit = 1 - min(.5, ao * .26) * step(-1.5, -.9, y + abs(NN.getX(i)) * .5 + max(0, z - .3) * .6);
    col.set(c.map((v, k) => v / all * lit * (k === 2 ? 1 - (1 - lit) * .12 : 1)), i * 3); flow[i] = (coat.body || 0) > max(coat.head || 0, coat.hip || 0, coat.front || 0, coat.neck || 0) ? 1 : 0;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('flow', new T.BufferAttribute(flow, 1)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return g;
}

// Packs the body small: whole numbers instead of decimals, and each triangle corner as the distance from the one before
const g = growBody(), A = g.attributes, n = A.position.count, ix = g.index.array, bytes = [], u16 = v => bytes.push(v & 255, v >> 8);
const P = A.position.array, Q = A.normal.array, W = A.skinWeight.array;
for (let i = 0; i < n * 3; i++) u16(Math.round((P[i] + 2) / 4 * 65535)); for (let i = 0; i < n * 3; i++) bytes.push(Math.round(Q[i] * 127) & 255);
for (let i = 0; i < n * 3; i++) bytes.push(Math.round(Math.sqrt(max(0, min(1, A.color.array[i]))) * 255)); for (let i = 0; i < n; i++) bytes.push(A.flow.array[i]);
for (let i = 0; i < n * 4; i++) bytes.push(A.skinIndex.array[i]); for (let i = 0; i < n * 4; i++) bytes.push(Math.round(W[i] * 255));
let was = 0; for (const v of ix) { let d = v - was; was = v; d = d < 0 ? -d * 2 - 1 : d * 2; while (d > 127) { bytes.push(d & 127 | 128); d >>= 7; } bytes.push(d); }
writeFileSync(new URL('../cat/body.js', import.meta.url), `// Cattings' finished body, made by tools/sculpt-cat.mjs. Do not edit by hand.\nexport const POINTS = ${n}, CORNERS = ${ix.length};\nexport const DATA = '${Buffer.from(bytes).toString('base64')}';\n`);
console.log(n, 'points', ix.length / 3, 'faces', Math.round(bytes.length / 1024), 'KB');
