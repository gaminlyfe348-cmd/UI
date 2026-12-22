// Checks everything that comes from the phone's storage, a backup or the internet before the app uses it.
// One bad value must never stop the app opening, so only the bad part is left out.
import { keyOf, parseKey, safeUrl } from './core.js';
const num = Number.isFinite, obj = x => !!x && typeof x === 'object' && !Array.isArray(x), text = x => typeof x === 'string' && !!x.trim(), list = x => Array.isArray(x) ? x : [];
export const REPEATS = ['none', 'daily', 'weekdays', 'weekly', 'monthly', 'yearly'], LEADS = ['0', '10', '30', '60', 'off'];
export const realDate = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) && keyOf(parseKey(k)) === k;
const realTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
export const webLink = u => typeof u === 'string' && /^https:\/\//i.test(u.trim()) ? u.trim() : null;

export function cleanTask(t, newId) {
  if (!obj(t) || !text(t.title) || !realDate(t.date)) return null;
  return { id: typeof t.id === 'string' && /^[\w-]{1,64}$/.test(t.id) ? t.id : newId(), title: t.title, date: t.date, time: realTime(t.time) ? t.time : '', repeat: REPEATS.includes(t.repeat) ? t.repeat : 'none',
    lead: LEADS.includes(String(t.lead)) ? String(t.lead) : '0', notes: typeof t.notes === 'string' ? t.notes : '', done: list(t.done).filter(k => typeof k === 'string') };
}
// Saved tasks are the owner's own. One with a damaged date is kept, and shown today; only what holds no task at all is left out. lost: how many.
export function savedTasks(v, newId, now = new Date()) {
  const all = list(v), tasks = all.map(t => cleanTask(obj(t) && !realDate(t.date) ? { ...t, date: keyOf(now) } : t, newId)).filter(Boolean);
  return { tasks, lost: v == null ? 0 : Array.isArray(v) ? all.length - tasks.length : 1 };
}
export const cleanApps = v => list(v).filter(a => obj(a) && text(a.name) && safeUrl(a.url)).map(a => ({ name: a.name.trim().slice(0, 60), url: a.url, icon: typeof a.icon === 'string' ? a.icon : undefined }));
export function cleanPrefs(v, fallback) {
  const p = { ...fallback, ...(obj(v) ? v : {}) }, at = p.place; if (p.unit !== 'f') p.unit = 'c';
  if (at !== null && !(obj(at) && text(at.name) && num(at.lat) && num(at.lon))) p.place = fallback.place; return p;
}
export function cleanWeather(w) {
  const has = (o, keys) => obj(o) && keys.every(k => Array.isArray(o[k]));
  return obj(w) && num(w.utc_offset_seconds) && num(w.current?.temperature_2m) && has(w.hourly, ['time', 'temperature_2m', 'weather_code'])
    && has(w.daily, ['time', 'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max', 'sunrise', 'sunset']) ? w : null;
}
export const cleanUK = u => obj(u) && Array.isArray(u.news) && Array.isArray(u.warnings) ? { at: num(u.at) ? u.at : 0, news: u.news.filter(n => text(n?.text)), warnings: u.warnings.filter(n => text(n?.title)).map(n => ({ ...n, text: text(n.text) ? n.text : '' })) } : null;
export const cleanDaily = d => !obj(d) || typeof d.key !== 'string' ? {} : Array.isArray(d.events) ? { ...d, events: d.events.filter(e => text(e?.text) && num(e.year)) } : { key: d.key };
export function readBackup(j, newId) { // null if it isn't a backup. Everything is checked before anything is saved.
  if (!obj(j) || !j.daybook || !Array.isArray(j.tasks)) return null;
  const byId = new Map(); for (const t of j.tasks.map(t => cleanTask(t, newId)).filter(Boolean)) byId.set(t.id, { ...t, title: t.title.slice(0, 200), notes: t.notes.slice(0, 20000) });
  return { tasks: [...byId.values()], skipped: j.tasks.filter(t => !cleanTask(t, newId)).length };
}
