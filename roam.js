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

const SPEED = 58; // pixels a second
export function createRoam(el, cat, ready) {
  let pos = { x: 0, y: 0 }, timer = 0, scrollT = 0, walking = false, naps = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), rnd = Math.random;
  // The whole screen, edge to edge; y below zero is up, above zero is over the tab bar
  const area = h => ({ w: Math.max(0, h.left - 2), h: Math.max(0, h.top - 2), down: Math.max(0, innerHeight - h.bottom - 4) });
  const put = (p, ms) => { pos = p; el.style.setProperty('--walk', ms + 'ms'); el.style.setProperty('--x', p.x + 'px'); el.style.setProperty('--y', p.y + 'px'); };
  // Where the cat would stand in its corner, worked out from layout so a walk in progress doesn't matter
  const home = () => { const s = getComputedStyle(el), right = innerWidth - parseFloat(s.right), bottom = innerHeight - parseFloat(s.bottom); return { left: right - 92, right: right - 12, top: bottom - 100, bottom }; };
  const blocks = () => [...document.querySelectorAll('#view button, #view a, #view input, #tabs button')].map(b => b.getBoundingClientRect()).filter(r => r.width && r.bottom > 0 && r.top < innerHeight);
  const can = () => ready() && !calm.matches && !document.hidden;
  const next = ms => { clearTimeout(timer); timer = setTimeout(step, ms); };
  function halt() { if (!walking) return; walking = false; const w = el.getBoundingClientRect(), h = home(); put({ x: Math.min(0, w.right - (h.right + 12)), y: w.bottom - h.bottom }, 0); cat.rest(); }
  function walk(to) {
    const dx = to.x - pos.x, dy = to.y - pos.y, d = Math.hypot(dx, dy); if (d < 8) return next(1500);
    const ms = d / SPEED * 1000; walking = true; cat.walk(Math.atan2(dx, dy), SPEED / (el.getBoundingClientRect().height || 120) * 5.6); put(to, ms);
    clearTimeout(timer); timer = setTimeout(() => { walking = false; cat.rest(); next(2500 + rnd() * 5000); }, ms);
  }
  function step() {
    if (!can()) return next(2000);
    const r = rnd(), h = home();
    const box = { left: h.left + pos.x, right: h.right + pos.x, top: h.top + pos.y, bottom: h.bottom + pos.y }, inWay = blocks().some(b => overlap(box, b) > 250);
    if (inWay || r < .7 || naps > 1) { naps = 0; return walk(pickSpot(h, area(h), blocks(), pos)); }
    naps++; next(cat.play(['wave', 'think', 'think', 'sleep', 'jump', 'cheer'][Math.floor(rnd() * 6)]) + 1500 + rnd() * 3500);
  }
  // After scrolling, step aside if the cat now covers something people tap.
  addEventListener('scroll', () => { clearTimeout(scrollT); scrollT = setTimeout(() => {
    if (!can() || walking) return; const h = home(), box = { left: h.left + pos.x, right: h.right + pos.x, top: h.top + pos.y, bottom: h.bottom + pos.y }; if (blocks().some(b => overlap(box, b) > 250)) walk(pickSpot(h, area(h), blocks(), pos));
  }, 500); }, { passive: true });
  addEventListener('resize', () => { walking = false; put({ x: 0, y: 0 }, 0); cat.rest(); });
  next(2800);
  return { halt, busy(ms) { halt(); next(ms + 3000); }, home() { walking = false; put({ x: 0, y: 0 }, 350); cat.rest(); next(6000); } };
}
