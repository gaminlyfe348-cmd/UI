// The app's appearance in one place. Change LOOK to restyle the app.
export const LOOK = { accent: '#2f82a7', ground: 'warm', mode: 'dark', sky: 'natural', font: 'System', clock: 300, size: 90, radius: 6, order: ['tasks', 'apps', 'quote', 'history', 'week', 'news'], hidden: [], buddy: true, buddyColor: '', buddyWear: 'sun' };
export const FONTS = { Archivo: 'Archivo, system-ui, sans-serif', System: 'system-ui, -apple-system, sans-serif', Nunito: 'Nunito, system-ui, sans-serif', 'Space Grotesk': '"Space Grotesk", system-ui, sans-serif', Newsreader: 'Newsreader, Georgia, serif' };
export const GROUNDS = { cool: ['#eef1f4', '#0e151d'], white: ['#ffffff', '#000000'], warm: ['#f3f0ea', '#171411'], tint: null };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// Nudges a color toward black or white until it is readable on `on`.
export const readable = (c, on, toward, min = 4.6) => { let r = c; for (let t = 0; t <= 1 && contrast(r, on) < min; t += .04) r = mix(c, toward, t); return r; };

export function lookCSS(l) {
  const [gl, gd] = GROUNDS[l.ground] || [mix(l.accent, '#ffffff', .9), mix(l.accent, '#000000', .86)];
  const cardL = l.ground === 'white' ? '#f3f4f5' : '#ffffff', cardD = mix(gd, '#ffffff', .07);
  const al = readable(l.accent, l.ground === 'white' ? cardL : gl, '#000000'), ad = readable(l.accent, cardD, '#ffffff');
  const vars = (bg, card, ink, soft, line, ac, bad) => `--bg:${bg};--card:${card};--ink:${ink};--soft:${soft};--line:${line};--accent:${ac};--on:${contrast(ac, '#ffffff') >= 4.5 ? '#ffffff' : '#0b0f14'};--bad:${bad}`;
  const L = vars(gl, cardL, '#15202b', readable('#5d6a78', gl, '#000000'), mix(gl, '#000000', .11), al, '#b3362b'), D = vars(gd, cardD, '#e8edf2', readable('#9aa8b6', cardD, '#ffffff'), mix(cardD, '#ffffff', .1), ad, '#ff9385');
  let css = `:root{--font:${FONTS[l.font] || FONTS.Archivo};--clock:${+l.clock};--r:${+l.radius}px;${l.mode === 'dark' ? D : L};color-scheme:${l.mode === 'auto' ? 'light dark' : l.mode}}`;
  if (l.mode === 'auto') css += `@media(prefers-color-scheme:dark){:root{${D}}}`;
  if (l.sky === 'accent') { const base = readable(l.accent, '#ffffff', '#000000', 5); for (const [p, a, b] of [['day', .3, 0], ['dawn', .5, .15], ['dusk', .6, .25], ['night', .85, .6]]) css += `.sky.${p}{--a:${mix(base, '#000000', a)};--b:${mix(base, '#000000', b)}}`; }
  if (l.sky === 'plain') css += '.sky.sky{background:var(--bg);color:var(--ink)}';
  return css + `#view{zoom:${+l.size / 100}}`;
}
export function applyLook(l) {
  let s = document.getElementById('look'); if (!s) { s = document.createElement('style'); s.id = 'look'; document.head.append(s); }
  s.textContent = lookCSS(l); return l;
}
