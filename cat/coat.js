// What the body and the live cat share: coat colors and the skeleton.
import * as T from './three.js';
const { abs, max, min } = Math;
// Coat colors. Colors are kept as [r, g, b].
export const hex = c => { const o = new T.Color(c); return [o.r, o.g, o.b]; };
export const FUR = { base: hex('#7f6b57'), grey: hex('#665d54'), dark: hex('#2b231d'), tan: hex('#ab8664'), cream: hex('#d3bda3'), white: hex('#f7f2ea') };
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), step = (a, b, v) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
export const near = (v, at, w) => 1 - step(w * .45, w, abs(v - at)); // 1 on a stripe, fading to 0 at its edge
export const ink = (c, k) => mix(c, FUR.dark, min(1, k));
// The skeleton, standing. y is up, z is forward, the floor is at FLOOR. Each joint is [y, z].
export const FLOOR = -1.64, SPINE = [[-.62, -.72], [-.42, -.2], [-.42, .42]], HEAD = [.32, 1.06];
export const FRONT = { x: .45, a: [-.66, .52], b: [-1.03, .42], c: [-1.4, .53], d: [-1.53, .63] }, BACK = { x: .5, a: [-.78, -.74], b: [-1.03, -.46], c: [-1.3, -.93], d: [-1.53, -.7] };
export const BONES = 5, LIMB = 4; // hips, waist, chest, head, tail; then upper, lower, heel and paw for each leg
