// The pink hearts, in the app and on the Cattings page: drawn as shapes, so they stay sharp at any size, and animated when something nice happens to him.
// Our own drawing. Only movement and fading are animated, few are shown at once, they let taps through, and they clear themselves away.
const NS = 'http://www.w3.org/2000/svg', SHAPE = 'M12 20.3C5.5 15.7 3 12.3 3 8.9A4.7 4.7 0 0 1 7.700 4.200c1.800 0 3.400 1 4.300 2.500.9-1.500 2.500-2.500 4.300-2.500A4.700 4.700 0 0 1 21 8.900c0 3.400-2.500 6.800-9 11.400z';
const PAINT = `<radialGradient id="gem-body" cx=".32" cy=".2" r=".95"><stop offset="0" stop-color="#ffa6c8"/><stop offset=".38" stop-color="#ff5b96"/><stop offset=".78" stop-color="#e0266c"/><stop offset="1" stop-color="#b3124f"/></radialGradient><linearGradient id="gem-shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient><linearGradient id="gem-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd3e3"/><stop offset=".5" stop-color="#ff7dac" stop-opacity=".5"/><stop offset="1" stop-color="#8f0c3f"/></linearGradient><radialGradient id="gem-bounce" cx=".62" cy=".8" r=".42"><stop offset="0" stop-color="#ff8fc0" stop-opacity=".75"/><stop offset="1" stop-color="#ff8fc0" stop-opacity="0"/></radialGradient>`;
const make = html => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; return s; };
export function gem() { // one shaded, glossy heart
  if (!document.getElementById('gem-body')) { const d = make(`<defs>${PAINT}</defs>`); d.setAttribute('style', 'position:absolute;width:0;height:0'); document.body.append(d); }
  const s = make(`<path d="${SHAPE}" fill="url(#gem-body)"/><path d="${SHAPE}" fill="url(#gem-bounce)"/><path d="${SHAPE}" fill="none" stroke="url(#gem-rim)" stroke-width=".7"/><path d="M4.700 9.200C4.500 7 6 5.500 7.900 5.500c.9 0 1.700.3 2.300.9-2.600-.1-4.300 1-5.500 2.800z" fill="url(#gem-shine)"/><ellipse cx="17.200" cy="6.700" rx="1.500" ry=".8" transform="rotate(28 17.200 6.700)" fill="#fff" opacity=".6"/>`); s.classList.add('gem'); return s;
}

export const MOST = 18; // hearts on screen at once
// What each kindness gives: how many, how big, how far they go and for how long. A new heart also gets one big heart that beats.
export const SHOW = { pat: { n: 4, size: [20, 32], rise: 92, ms: 1900 }, feed: { n: 5, size: [20, 34], rise: 84, ms: 1700 }, play: { n: 7, size: [18, 30], rise: 70, ms: 1300, out: true }, treat: { n: 8, size: [18, 32], rise: 84, ms: 1600, out: true }, little: { n: 1, size: [22, 24], rise: 70, ms: 1500 }, heart: { n: 10, size: [16, 30], rise: 96, ms: 1700, out: true, big: 84 } };
const ease = t => 1 - (1 - t) ** 3, live = new Set();
// The path of one heart as keyframes. Sizes only ever shrink from full, so nothing is blown up and blurred.
export function path({ rise, out }, i, n, rnd = Math.random) {
  const side = n > 1 ? i / (n - 1) * 2 - 1 : 0, drift = side * (out ? 78 : 30) + (rnd() - .5) * 14, sway = out ? 0 : 5 + rnd() * 5, turn = rnd() * 6, up = rise * (out ? 1.15 - Math.abs(side) * .55 : .8 + rnd() * .4), tilt = side * 16 + (rnd() - .5) * 12;
  return Array.from({ length: 17 }, (_, k) => { const t = k / 16, e = ease(t), grow = t < .15 ? .2 + t / .15 * .8 : t < .28 ? 1 - (t - .15) / .13 * .12 : .88 - Math.max(0, t - .6) * .5;
    return { offset: t, transform: `translate(${(drift * e + Math.sin(turn + t * 6) * sway * t).toFixed(1)}px,${(-up * e + (out ? 26 * t * t : 0)).toFixed(1)}px) rotate(${(tilt * e).toFixed(1)}deg) scale(${grow.toFixed(3)})`, opacity: t < .08 ? +(t / .08).toFixed(2) : t > .62 ? +Math.max(0, 1 - (t - .62) / .38).toFixed(2) : 1 }; });
}
const BEAT = [[0, .2, 0], [.14, 1, 1], [.22, .84, 1], [.32, 1, 1], [.42, .86, 1], [.52, .98, 1], [.62, .88, 1], [.78, .88, 1], [1, .7, 0]].map(([offset, s, opacity]) => ({ offset, opacity, transform: `translateY(${offset > .62 ? (.62 - offset) * 90 : 0}px) scale(${s})` }));
const FADE = [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .65 }, { opacity: 0 }];
function float(x, y, size, frames, ms, delay) {
  const e = document.createElement('span'); e.className = 'gemfloat'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `position:fixed;z-index:8;pointer-events:none;opacity:0;will-change:transform,opacity;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
  const g = gem(); g.style.cssText = 'display:block;width:100%;height:100%'; e.append(g); document.body.append(e); live.add(e); const gone = () => { live.delete(e); e.remove(); };
  if (e.animate) e.animate(frames, { duration: ms, delay, fill: 'both' }).onfinish = gone; setTimeout(gone, ms + delay + 400); // the timer clears up if the phone paused the animation
}
export function burst(kind, box, calm = false) { // box: where he is. calm: Reduce Motion, so they only fade in and out
  const s = SHOW[kind] || SHOW.pat, x = box.left + box.width / 2, y = box.top + box.height * .3;
  if (s.big) float(x, box.top - s.big * .1, s.big, calm ? FADE : BEAT, 2300, 0);
  const n = Math.min(calm ? Math.min(3, s.n) : s.n, MOST - live.size);
  for (let i = 0; i < n; i++) { const side = n > 1 ? i / (n - 1) * 2 - 1 : 0, size = s.size[0] + Math.random() * (s.size[1] - s.size[0]);
    float(x + side * box.width * (calm ? .4 : .2), y - (calm ? 14 : 0), size, calm ? FADE : path(s, i, n), s.ms * (calm ? 1 : .9 + Math.random() * .2), (s.big ? 180 : 0) + (s.out ? Math.random() * 90 : i * 110)); }
}
// The heart in the meter gives a little beat when it grows
export const beat = e => e.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.28)', offset: .25 }, { transform: 'scale(.96)', offset: .45 }, { transform: 'scale(1.14)', offset: .65 }, { transform: 'scale(1)' }], { duration: 800, delay: 150, easing: 'ease-out' });
