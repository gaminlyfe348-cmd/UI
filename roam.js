// Lets the cat wander the screen. This only moves the cat's box; the cat itself lives in cat/.
export const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
// Tries random spots and returns the one covering the least of what people tap. Offsets are from the cat's corner, so negative x is left and negative y is up.
export function pickSpot(home, area, blocks, from, rnd = Math.random, tries = 24) {
  let best = null;
  for (let i = 0; i < tries; i++) {
    const x = -rnd() * area.w, y = (area.down || 0) - rnd() * (area.h + (area.down || 0)), box = { left: home.left + x, right: home.right + x, top: home.top + y, bottom: home.bottom + y };
    const near = Math.hypot(x - from.x, y - from.y) < 70 ? 4000 : 0, cost = blocks.reduce((n, b) => n + overlap(box, b), near);
    if (!best || cost < best.cost) best = { x, y, cost }; if (!cost) break;
  }
  return best;
}

// What he does next, left to himself. Mostly he strolls, sometimes through two or three spots without stopping, then rests a little or does something small.
// Never the same small thing twice running, and a nap only after some walking.
export function plan(state, rnd = Math.random) {
  if (state.inWay || state.still > 0 || rnd() < .75) return { legs: 1 + Math.floor(rnd() * 3), speed: 46 + rnd() * 22 };
  const acts = ['wave', 'think', 'jump', 'cheer', 'rub', 'stretch', ...(state.legs > 5 ? ['sleep', 'sleep'] : [])].filter(a => a !== state.act); return { act: acts[Math.floor(rnd() * acts.length)] };
}
export function createRoam(el, cat, ready, lively = () => false) {
  let pos = { x: 0, y: 0 }, timer = 0, scrollT = 0, walking = false, set = 0; const state = { still: 0, legs: 0, act: '', inWay: false };
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), rnd = Math.random;
  // The whole screen, edge to edge; y below zero is up, above zero is over the tab bar
  const area = h => ({ w: Math.max(0, h.left - 2), h: Math.max(0, h.top - 2), down: Math.max(0, innerHeight - h.bottom - 4) });
  const put = (p, ms) => { pos = p; el.style.setProperty('--walk', ms + 'ms'); el.style.setProperty('--x', p.x + 'px'); el.style.setProperty('--y', p.y + 'px'); };
  // Where the cat would stand in its corner, worked out from layout so a walk in progress doesn't matter
  const home = () => { const s = getComputedStyle(el), right = innerWidth - parseFloat(s.right), bottom = innerHeight - parseFloat(s.bottom); return { left: right - 92, right: right - 12, top: bottom - 100, bottom }; };
  const blocks = () => [...document.querySelectorAll('#view button, #view a, #view input, #tabs button')].map(b => b.getBoundingClientRect()).filter(r => r.width && r.bottom > 0 && r.top < innerHeight);
  const can = () => ready() && (!calm.matches || lively()) && !document.hidden;
  const next = ms => { clearTimeout(timer); timer = setTimeout(step, ms); };
  function halt() { if (!walking) return; walking = false; const w = el.getBoundingClientRect(), h = home(); put({ x: Math.min(0, w.right - (h.right + 12)), y: w.bottom - h.bottom }, 0); cat.rest(); }
  // legs: how many more spots he goes on to without stopping. speed is in pixels a second, the same for the whole stroll so his feet keep time.
  function walk(to, legs = 1, speed = 58) {
    const dx = to.x - pos.x, dy = to.y - pos.y, d = Math.hypot(dx, dy); if (d < 8) { if (walking) { walking = false; cat.rest(); } return next(1500); }
    const ms = d / speed * 1000; if (!walking) set = performance.now(); walking = true; cat.walk(Math.atan2(dx, dy), speed / (el.getBoundingClientRect().height || 120) * 5.6); put(to, ms);
    clearTimeout(timer); state.legs++; timer = setTimeout(() => {
      if (legs > 1 && can() && performance.now() - set < 2e4) /* a walk lasts a minute at most, and big screens have long legs */ { const h = home(); return walk(pickSpot(h, area(h), blocks(), pos), legs - 1, speed); }
      walking = false; cat.rest(); next(1200 + rnd() * 3300);
    }, ms);
  }
  function step() {
    if (!can()) return next(2000);
    const h = home();
    const box = { left: h.left + pos.x, right: h.right + pos.x, top: h.top + pos.y, bottom: h.bottom + pos.y }, around = blocks(); state.inWay = around.some(b => overlap(box, b) > 250);
    const p = plan(state, rnd);
    if (p.legs) { state.still = 0; return walk(pickSpot(h, area(h), around, pos), p.legs, p.speed); }
    state.still++; state.act = p.act; if (p.act === 'sleep') state.legs = 0; next(cat.play(p.act) + 800 + rnd() * 1800);
  }
  // After scrolling, step aside if the cat now covers something people tap.
  addEventListener('scroll', () => { clearTimeout(scrollT); scrollT = setTimeout(() => {
    if (!can() || walking) return; const h = home(), box = { left: h.left + pos.x, right: h.right + pos.x, top: h.top + pos.y, bottom: h.bottom + pos.y }; if (blocks().some(b => overlap(box, b) > 250)) walk(pickSpot(h, area(h), blocks(), pos));
  }, 500); }, { passive: true });
  // Turning the phone puts him back in his corner. If he is talking or doing a move there, he carries on.
  let size = innerWidth + 'x' + innerHeight; addEventListener('resize', () => { const now = innerWidth + 'x' + innerHeight; if (now === size) return; size = now; put({ x: 0, y: 0 }, 0); if (walking) { walking = false; cat.rest(); next(3500); } });
  next(3200);
  return { halt, busy(ms) { halt(); next(ms + 2000); }, home() { walking = false; put({ x: 0, y: 0 }, 350); cat.rest(); next(3500); } };
}
