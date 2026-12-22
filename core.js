// Pure logic: no DOM, no network. Covered by test.mjs.
export const pad = n => String(n).padStart(2, '0');
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const lastDay = d => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

export function occursOn(t, key) {
  if (key < t.date) return false;
  if (!t.repeat || t.repeat === 'none') return key === t.date;
  const d = parseKey(key), s = parseKey(t.date);
  switch (t.repeat) {
    case 'daily': return true;
    case 'weekdays': return d.getDay() > 0 && d.getDay() < 6;
    case 'weekly': return d.getDay() === s.getDay();
    case 'monthly': return d.getDate() === Math.min(s.getDate(), lastDay(d));
    case 'yearly': return d.getMonth() === s.getMonth() && d.getDate() === Math.min(s.getDate(), lastDay(d));
  }
  return false;
}
export const isDone = (t, key) => (t.done || []).includes(key);
export const tasksOn = (tasks, key) => tasks.filter(t => occursOn(t, key))
  .sort((a, b) => (a.time || '').localeCompare(b.time || '') || a.title.localeCompare(b.title));
export const overdue = (tasks, today) => tasks
  .filter(t => (!t.repeat || t.repeat === 'none') && t.date < today && !isDone(t, t.date))
  .sort((a, b) => a.date.localeCompare(b.date));

export function reminderAt(t, key) {
  if (!t.time || t.lead === 'off') return null;
  const [h, m] = t.time.split(':').map(Number), d = parseKey(key);
  d.setHours(h, m - Number(t.lead || 0), 0, 0);
  return d;
}
// Reminders that came due within the last `grace` minutes. Tomorrow is included for lead times that cross midnight.
export function dueReminders(tasks, now, sent, grace = 15) {
  const out = [], today = keyOf(now);
  for (const key of [today, addDays(today, 1)]) for (const t of tasksOn(tasks, key)) {
    const at = reminderAt(t, key), id = `${t.id}|${key}|${t.time}`;
    if (at && at <= now && now - at < grace * 6e4 && !isDone(t, key) && !sent.includes(id)) out.push({ t, key, id });
  }
  return out;
}

export const dayNumber = key => { const d = parseKey(key); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
// Same pick all day, scattered from day to day; `shift` moves to another one.
export function dailyIndex(key, len, shift = 0) {
  let x = dayNumber(key) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); x = (x ^ (x >>> 15)) >>> 0;
  return (x % len + shift) % len;
}

export function phaseOf(now, rise, set) {
  const n = +now, H = 36e5;
  if (n < rise - H || n > set + H) return 'night';
  if (n < rise + H) return 'dawn';
  if (n > set - H) return 'dusk';
  return 'day';
}
// Approximate solar height through 24h: 0 at sunrise and sunset, positive between them.
export function sunHeight(hour, riseH, setH) {
  const noon = (riseH + setH) / 2, half = (setH - riseH) / 2, r = Math.PI / 12;
  return Math.cos((hour - noon) * r) - Math.cos(half * r);
}

export function headingFrom(e, screenAngle = 0) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) h = e.webkitCompassHeading;
  else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
  return h === null ? null : (h + screenAngle + 720) % 360;
}
export const cardinal = h => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(h / 45) % 8];

export function safeUrl(raw) {
  let u = (raw || '').trim();
  if (!u) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  return /^(javascript|data|vbscript|blob|file):/i.test(u) ? null : u;
}

const WMO = { 0: ['Clear', 'sun'], 1: ['Mostly clear', 'sun'], 2: ['Partly cloudy', 'part'], 3: ['Overcast', 'cloud'], 45: ['Fog', 'fog'], 48: ['Icy fog', 'fog'], 51: ['Light drizzle', 'rain'], 53: ['Drizzle', 'rain'], 55: ['Heavy drizzle', 'rain'], 56: ['Freezing drizzle', 'rain'], 57: ['Freezing drizzle', 'rain'], 61: ['Light rain', 'rain'], 63: ['Rain', 'rain'], 65: ['Heavy rain', 'rain'], 66: ['Freezing rain', 'rain'], 67: ['Freezing rain', 'rain'], 71: ['Light snow', 'snow'], 73: ['Snow', 'snow'], 75: ['Heavy snow', 'snow'], 77: ['Snow grains', 'snow'], 80: ['Light showers', 'rain'], 81: ['Showers', 'rain'], 82: ['Heavy showers', 'rain'], 85: ['Snow showers', 'snow'], 86: ['Heavy snow showers', 'snow'], 95: ['Thunderstorm', 'storm'], 96: ['Storm with hail', 'storm'], 99: ['Storm with hail', 'storm'] };
export const weatherOf = c => WMO[c] || ['Unknown', 'cloud'];

const esc = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
function fold(line) { // iCalendar lines are limited to 75 bytes
  const enc = new TextEncoder(); let out = '', n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += ch; n += b; }
  return out;
}
export function rrule(t) {
  const day = parseKey(t.date).getDate(), DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  return { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: `FREQ=WEEKLY;BYDAY=${DAYS[parseKey(t.date).getDay()]}`, yearly: 'FREQ=YEARLY',
    monthly: day <= 28 ? 'FREQ=MONTHLY' : `FREQ=MONTHLY;BYMONTHDAY=${Array.from({ length: day - 27 }, (_, i) => 28 + i)};BYSETPOS=-1` }[t.repeat] || null;
}
// First real occurrence: a weekday task may have been created on a weekend.
export function firstDate(t) { let k = t.date; for (let i = 0; i < 7 && !occursOn(t, k); i++) k = addDays(k, 1); return k; }
export function toICS(tasks, now = new Date()) {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daybook//EN', 'CALSCALE:GREGORIAN'];
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  for (const t of tasks) {
    const k = firstDate(t), d = k.replace(/-/g, '');
    L.push('BEGIN:VEVENT', `UID:${t.id}@daybook`, `DTSTAMP:${stamp}`);
    if (t.time) L.push(`DTSTART:${d}T${t.time.replace(':', '')}00`, 'DURATION:PT15M');
    else L.push(`DTSTART;VALUE=DATE:${d}`);
    if (rrule(t)) L.push('RRULE:' + rrule(t));
    L.push('SUMMARY:' + esc(t.title));
    if (t.notes) L.push('DESCRIPTION:' + esc(t.notes));
    if (t.lead !== 'off') L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(t.title), 'TRIGGER:' + (t.time ? `-PT${Number(t.lead || 0)}M` : 'PT9H'), 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
export function googleCalUrl(t) {
  const k = firstDate(t), d = k.replace(/-/g, '');
  let dates = `${d}/${addDays(k, 1).replace(/-/g, '')}`;
  if (t.time) {
    const [h, m] = t.time.split(':').map(Number), e = parseKey(k); e.setHours(h, m + 15);
    dates = `${d}T${pad(h)}${pad(m)}00/${keyOf(e).replace(/-/g, '')}T${pad(e.getHours())}${pad(e.getMinutes())}00`;
  }
  const p = new URLSearchParams({ action: 'TEMPLATE', text: t.title, dates, details: t.notes || '' });
  if (rrule(t)) p.set('recur', 'RRULE:' + rrule(t));
  return 'https://calendar.google.com/calendar/render?' + p;
}
