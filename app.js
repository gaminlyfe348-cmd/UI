import * as C from './core.js';
import { reply } from './brain.js';
import { LOOK, applyLook } from './look.js';
import { QUOTES, FACTS, PRESETS } from './content.js';
import * as P from './posts.js';
import * as H from './hearts.js';
import { help } from './help.js';
import * as V from './clean.js';
import * as S from './stats.js';
import * as T from './treat.js';
import * as J from './joy.js';
import { gem, burst, beat } from './glow.js';

/* ---------- storage ---------- */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const stored = k => { try { return localStorage.getItem('daybook.' + k); } catch { return null; } }; // storage can be blocked altogether
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('daybook.' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('daybook.' + k, JSON.stringify(v)); return true; } catch { toast('Couldn’t save: this browser’s storage is full or turned off.'); return false; } };
const saveAll = o => { // all of it or none of it
  const old = Object.keys(o).map(k => ['daybook.' + k, stored(k)]);
  try { for (const k in o) localStorage.setItem('daybook.' + k, JSON.stringify(o[k])); return true; }
  catch { try { for (const [k] of old) localStorage.removeItem(k); for (const [k, v] of old) if (v !== null) localStorage.setItem(k, v); } catch { /* blocked, so nothing was written */ } return false; }
};
const newId = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
const DAMAGED = {}, read = V.savedTasks(load('tasks', stored('tasks') && DAMAGED), newId), damaged = read.lost > 0;
if (damaged) try { localStorage.setItem('daybook.tasks-damaged', stored('tasks')); } catch { /* no room for the untouched copy */ }
let tasks = read.tasks;
let apps = load('apps', null); apps = Array.isArray(apps) ? V.cleanApps(apps) : (IOS ? [{ ...PRESETS[0], url: 'message://' }, ...PRESETS.slice(1, 4), PRESETS.find(p => p.name === 'Apple Weather')] : PRESETS.slice(0, 4));
let prefs = V.cleanPrefs(load('prefs', {}), { unit: 'c', place: { name: 'London', lat: 51.51, lon: -.13 } });
let weather = V.cleanWeather(load('weather', null)), daily = V.cleanDaily(load('daily', {})), uk = V.cleanUK(load('uk', null));
let posts = P.cleanPosts(load('posts', null)), postDay = Math.max(0, P.planDay(posts.start, C.keyOf(new Date())));
let hearts = H.cleanHearts(load('hearts', null)), hunger = S.cleanHunger(load('hunger', null)); J.remember(load('said', null), s => { try { localStorage.setItem('daybook.said', JSON.stringify(s)); } catch { /* he may repeat himself, that's all */ } });
let finds = T.cleanFinds(load('finds', null), C.keyOf(new Date())), game = null; if (!load('finds', null)?.met) save('finds', finds);
let tab = 'today', sel = C.keyOf(new Date()), month = sel.slice(0, 7), shift = { q: 0, h: 0 }, weatherError = '';

let look = applyLook(LOOK);

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function h(tag, props = {}, ...kids) { // text is always set as text, never parsed as HTML
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'class') el.className = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(x => x != null && x !== false)); return el;
}
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
  moon: '<path d="M19.5 14.3A8 8 0 0 1 9.7 4.5a8 8 0 1 0 9.8 9.8z"/>',
  part: '<path d="M8 6.2A4 4 0 0 1 15 8M10 2v1.4M4.6 4.6l1 1M16.4 4.6l-1 1"/><path d="M7 20a4 4 0 0 1 .3-8 5.5 5.5 0 0 1 10.5 1.4A3.4 3.4 0 0 1 17.5 20z"/>',
  cloud: '<path d="M7 18.5a4.3 4.3 0 0 1 .3-8.6 5.8 5.8 0 0 1 11 1.5 3.6 3.6 0 0 1-.4 7.1z"/>',
  rain: '<path d="M7 15a4 4 0 0 1 .3-8 5.6 5.6 0 0 1 10.6 1.5A3.4 3.4 0 0 1 17.5 15M8.5 18l-1 3M12.5 17l-1 3M16.5 18l-1 3"/>',
  snow: '<path d="M7 14a4 4 0 0 1 .3-8 5.6 5.6 0 0 1 10.6 1.5A3.4 3.4 0 0 1 17.5 14M8 18h.01M12 17h.01M16 18h.01M10 21h.01M14 21h.01"/>',
  storm: '<path d="M7 14a4 4 0 0 1 .3-8 5.6 5.6 0 0 1 10.6 1.5A3.4 3.4 0 0 1 17.5 14M13 11l-3 5h4l-3 5"/>',
  fog: '<path d="M4 8h13M7 12h13M4 16h12M9 20h9"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>', chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
  phone: '<path d="M6 3h3l2 5-2.5 1.6a11 11 0 0 0 5.9 5.9L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
  pin: '<path d="M12 21s7-6.3 7-11.5a7 7 0 0 0-14 0C5 14.700 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5.500 3.500-5.500 3.500z"/>', link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 2.800V6M16 2.800V6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  fish: '<path d="M2.500 12c3-5 9.500-6.500 14-1.800L21.500 6.500v11l-5-3.700C12 18.500 5.500 17 2.500 12z"/>', heart: '<path d="M12 20.3C5.500 15.700 3 12.300 3 8.900A4.700 4.700 0 0 1 7.700 4.200c1.800 0 3.400 1 4.300 2.500.9-1.500 2.500-2.500 4.300-2.500A4.700 4.700 0 0 1 21 8.900c0 3.400-2.500 6.800-9 11.400z"/>',
  box: '<path d="M4 9.5h16V20H4zM3 6h18v3.5H3zM12 6v14M12 6C9 6 7 5 7.5 3.5S11 3 12 6c1-3 4-4 4.5-2.5S15 6 12 6z"/>', boxopen: '<path d="M4 11h16v9H4zM4 11L2 7.5l8-1.5M20 11l2-3.5-8-1.5"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 9l5 3-5 3z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', left: '<path d="M14.500 5l-7 7 7 7"/>', right: '<path d="M9.500 5l7 7-7 7"/>',
};
function icon(n) { const s = document.createElement('span'); s.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${Object.hasOwn(ICONS, n) ? ICONS[n] : ICONS.link}</svg>`; return s.firstChild; }
let toastT; function toast(m, ms = 4000) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
async function getJSON(url, tries = 2) {
  let r;
  try { r = await fetch(url, { signal: AbortSignal.timeout(15000) }); }
  catch (e) { if (tries > 1 && navigator.onLine) return getJSON(url, tries - 1); throw e; }
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const fmtTime = t => { const [a, b] = t.split(':'); return new Date(2000, 0, 1, a, b).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
const fmtDay = (k, o = { weekday: 'long', month: 'long', day: 'numeric' }) => C.parseKey(k).toLocaleDateString([], o);
const deg = c => Math.round(prefs.unit === 'f' ? c * 9 / 5 + 32 : c) + '°';
const wind = k => Math.round(k * .6214) + ' mph';
// Times at the chosen place, which may be in another time zone than the phone.
const placeTime = (unix, o) => new Date((unix + weather.utc_offset_seconds) * 1000).toLocaleTimeString([], { timeZone: 'UTC', ...o });

/* ---------- live data ---------- */
let busy = false;
async function refreshWeather(force) {
  const p = prefs.place;
  if (!p || busy || (!force && weather && Date.now() - weather.at < 15 * 6e4)) return;
  busy = true;
  try {
    const q = new URLSearchParams({ latitude: p.lat, longitude: p.lon, current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day', hourly: 'temperature_2m,weather_code,precipitation_probability,is_day', daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset', timezone: 'auto', timeformat: 'unixtime', forecast_days: 7, models: 'ukmo_seamless' }); // The Met Office's own forecast model
    const w = await getJSON('https://api.open-meteo.com/v1/forecast?' + q);
    if (!V.cleanWeather(w)) throw new Error('Unexpected reply');
    const full = w.daily.time.map((_, i) => i).filter(i => w.daily.weather_code[i] !== null && w.daily.temperature_2m_max[i] !== null); // the last day is often incomplete
    for (const k in w.daily) w.daily[k] = full.map(i => w.daily[k][i]);
    if (p !== prefs.place) return;
    weather = { ...w, at: Date.now() }; weatherError = ''; save('weather', weather);
  } catch { weatherError = 'Couldn’t update the weather.'; }
  finally { busy = false; }
  if (p !== prefs.place) refreshWeather(true); else redraw();
}
// Gathered every 30 minutes by .github/workflows/uk.yml
async function refreshUK() {
  try { const j = V.cleanUK(await getJSON('https://raw.githubusercontent.com/gaminlyfe348-cmd/UI/data/uk.json')); if (!j) return; uk = j; save('uk', uk); redraw(); } catch { /* keep the last copy */ }
}
async function refreshDaily() {
  refreshUK(); const key = C.keyOf(new Date()), [, m, d] = key.split('-');
  if (daily.key !== key) { daily = { key }; shift = { q: 0, h: 0 }; }
  const base = 'https://en.wikipedia.org/api/rest_v1/feed/';
  await Promise.all([
    daily.events || getJSON(`${base}onthisday/events/${m}/${d}`).then(j => { daily.events = j.events.map(e => ({ year: e.year, text: e.text, url: e.pages?.[0]?.content_urls?.mobile?.page })); daily = V.cleanDaily(daily); }).catch(() => {}),
  ]);
  save('daily', daily); redraw();
}
function setPlace(place) { prefs.place = place; weather = null; weatherError = ''; save('prefs', prefs); save('weather', null); redraw(); refreshWeather(true); }
function locate() {
  if (!navigator.geolocation) return placeSheet();
  toast('Finding your location…');
  navigator.geolocation.getCurrentPosition(
    // About 1 km precision: enough for a forecast, and all that leaves the phone.
    p => { toast('Location set'); setPlace({ name: 'Current location', lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), gps: true }); },
    () => { toast('Location isn’t available. Search for your city instead.'); placeSheet(); }, { timeout: 12000, maximumAge: 6e5 });
}

/* ---------- today ---------- */
function sunTimes(now) {
  if (weather?.daily?.sunrise) {
    const i = weather.daily.time.findIndex(t => now / 1000 >= t && now / 1000 < t + 86400), r = weather.daily.sunrise[i], s = weather.daily.sunset[i];
    if (r && s && s > r) return { r: r * 1000, s: s * 1000, real: true, i };
  }
  const d = new Date(now); return { r: d.setHours(6, 30, 0, 0), s: d.setHours(18, 30, 0, 0), real: false, i: -1 };
}
function sky() {
  const now = new Date(), sun = sunTimes(now), phase = C.phaseOf(now, sun.r, sun.s), hr = now.getHours();
  const hello = hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const parts = new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).formatToParts(now), ap = parts.find(p => p.type === 'dayPeriod')?.value;
  const el = h('header', { class: 'sky ' + phase },
    h('div', { class: 'top' },
      h('div', {}, h('p', { class: 'date' }, hello), h('p', {}, fmtDay(C.keyOf(now))), prefs.place && h('button', { class: 'place', 'aria-label': `Weather for ${prefs.place.name}. Change place`, onclick: placeSheet }, icon('pin'), prefs.place.name),
        h('h1', { class: 'clock num' }, parts.filter(p => p.type !== 'dayPeriod').map(p => p.value).join('').trim(), ap && h('small', {}, ap))),
      weather && h(IOS ? 'a' : 'div', { class: 'now', href: IOS ? 'weather://' : null, 'aria-label': IOS ? `${deg(weather.current.temperature_2m)}, ${C.weatherOf(weather.current.weather_code)[0]}. Open Apple Weather` : null }, h('b', { class: 'num' }, deg(weather.current.temperature_2m)), h('span', {}, C.weatherOf(weather.current.weather_code)[0]), h('span', {}, 'Feels ' + deg(weather.current.apparent_temperature)))));
  // The sun's path over 24 hours; the horizontal line is the horizon.
  const off = weather && sun.real ? weather.utc_offset_seconds * 1000 : -now.getTimezoneOffset() * 6e4, hrs = ms => ((ms + off) % 864e5) / 36e5;
  const rise = hrs(sun.r), set = hrs(sun.s), y = x => 50 - C.sunHeight(x, rise, set) * 30, t = hrs(+now);
  let path = ''; for (let i = 0; i <= 96; i++) path += `${i ? 'L' : 'M'}${(i / 96 * 400).toFixed(1)} ${y(i / 4).toFixed(1)}`;
  const up = y(t) <= 50, wrap = h('div');
  wrap.innerHTML = `<svg class="arc" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.500" vector-effect="non-scaling-stroke"/><path d="M0 50H400" stroke="currentColor" stroke-opacity=".35" vector-effect="non-scaling-stroke"/><path d="M${t / 24 * 400} ${y(t)}h.01" stroke="${up ? '#f4b740' : '#dfe8f5'}" stroke-width="${up ? 20 : 13}" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  el.append(wrap.firstChild);
  if (weather) {
    if (sun.real) el.append(h('div', { class: 'sunline num' }, h('span', {}, 'Sunrise ' + placeTime(sun.r / 1000, { hour: 'numeric', minute: '2-digit' })), h('span', {}, 'Sunset ' + placeTime(sun.s / 1000, { hour: 'numeric', minute: '2-digit' }))));
    const H = weather.hourly, from = H.time.findIndex(x => x * 1000 > now - 36e5);
    if (from >= 0) el.append(h('div', { class: 'hours num', tabindex: 0, 'aria-label': 'Next 12 hours' }, H.time.slice(from, from + 12).map((x, j) => {
      const i = from + j, ic = C.weatherOf(j ? H.weather_code[i] : weather.current.weather_code)[1];
      return h('div', {}, j ? placeTime(x, { hour: 'numeric' }) : 'Now', icon(ic === 'sun' && !H.is_day?.[i] ? 'moon' : ic), deg(j ? H.temperature_2m[i] : weather.current.temperature_2m));
    })));
  } else if (!prefs.place) el.append(h('button', { class: 'skybtn', onclick: locate }, 'Show my local weather'));
  else el.append(h('p', { class: 'small', style: 'margin-top:10px' }, weatherError || 'Loading weather…'), weatherError && h('button', { class: 'skybtn', onclick: () => refreshWeather(true) }, 'Try again'));
  return el;
}
function taskRow(t, key, late) {
  const done = C.isDone(t, key), rep = { daily: 'Every day', weekdays: 'Weekdays', weekly: 'Every week', monthly: 'Every month', yearly: 'Every year' }[t.repeat];
  const meta = [late && 'Overdue from ' + fmtDay(key, { month: 'short', day: 'numeric' }), t.time && fmtTime(t.time), rep, t.notes].filter(Boolean).join(' · ');
  return h('div', { class: 'task' + (done ? ' done' : '') },
    h('button', { class: 'check', role: 'checkbox', 'aria-checked': String(done), 'aria-label': 'Done: ' + t.title, onclick: () => { t.done = done ? t.done.filter(k => k !== key) : [...(t.done || []), key]; save('tasks', tasks); redraw(); if (!done) praise(); } }, h('i', {}, icon('check'))),
    h('button', { class: 'body', onclick: () => taskSheet(t) }, h('b', {}, t.title), meta && h('span', { class: 'small ' + (late ? 'late' : 'soft') }, meta)));
}
const taskList = (key, empty, late = []) => { const list = C.tasksOn(tasks, key); return h('div', { class: 'card' }, late.map(t => taskRow(t, t.date, true)), list.map(t => taskRow(t, key)), !list.length && !late.length && h('p', { class: 'pad soft' }, empty)); };
function appGrid() {
  return h('div', { class: 'apps' }, apps.map(a => { const url = C.safeUrl(a.url), web = /^https?:/i.test(url || ''); return url && h('a', { href: url, target: web ? '_blank' : null, rel: web ? 'noopener' : null }, h('span', {}, a.icon ? icon(a.icon) : [...a.name][0].toUpperCase()), a.name); }));
}
function today() {
  const key = C.keyOf(new Date()), list = C.tasksOn(tasks, key), left = list.filter(t => !C.isDone(t, key)).length;
  const q = QUOTES[C.dailyIndex(key, QUOTES.length, shift.q)], live = daily.key === key && daily.events?.length, facts = live ? daily.events : FACTS, f = facts[C.dailyIndex(key, facts.length, shift.h)];
  const sec = (name, act, ...k) => h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, name), act), ...k), btn = (t, fn) => h('button', { class: 'link', onclick: fn }, t);
  const out = [part(sky, 'The sky')], S = {};
  // Old warnings could mislead, so they are dropped after three hours.
  const warn = uk && Date.now() - uk.at < 108e5 ? uk.warnings : [];
  if (warn.length) out.push(h('section', { class: 'sec' }, warn.slice(0, 4).map(a => h('a', { class: 'alert', href: C.safeUrl(a.url), target: '_blank', rel: 'noopener' }, h('b', {}, a.title), h('span', { class: 'small' }, a.text)))));
  S.tasks = part(() => sec(list.length ? (left ? `${left} to do today` : 'All done today') : 'Today', btn('Add task', () => taskSheet()), taskList(key, 'Nothing planned. Add a task and it will show up here.', C.overdue(tasks, key))), 'tasks');
  const pd = P.planDay(posts.start, key);
  if (pd >= 0) {
    const all = P.POSTS[pd].map(postOf), next = all.find(p => !p.done && (p.first || p.kind === 'L')) || all.find(p => !p.done);
    S.posts = part(() => sec('GTA 6 posts', btn('Open', () => { postDay = pd; go('posts'); }), h('div', { class: 'card pad' }, h('b', {}, `${all.filter(p => p.done).length} of ${all.length} posted today`), h('p', { class: 'small soft' }, next ? 'Next: ' + P.plainLabel(next.label) : 'Everything is posted.'))), 'posts');
  }
  S.apps = part(() => sec('Apps', btn('Edit', () => go('settings')), appGrid()), 'apps');
  S.quote = part(() => sec('Thought for today', btn('Another', () => { shift.q++; redraw(); }), h('blockquote', {}, q.text), h('p', { class: 'by' }, q.by)), 'quote');
  S.history = part(() => sec(live ? 'On this day' : 'From history', btn('Another', () => { shift.h++; redraw(); }), h('div', { class: 'card pad' }, h('div', { class: 'fact' }, h('b', { class: 'num' }, f.year < 0 ? `${-f.year} BC` : String(f.year)), h('p', {}, f.text, V.webLink(f.url) && [' ', h('a', { href: V.webLink(f.url), target: '_blank', rel: 'noopener' }, 'Read more')])))), 'history');
  if (weather) {
    const D = weather.daily;
    S.week = part(() => sec('This week', null, h('div', { class: 'card week num' }, D.time.map((x, i) => {
      const name = new Date((x + weather.utc_offset_seconds) * 1000).toLocaleDateString([], { weekday: 'long', timeZone: 'UTC' }), r = D.precipitation_probability_max[i];
      return h('div', {}, h('span', {}, i ? name : 'Today'), icon(C.weatherOf(D.weather_code[i])[1]), h('span', { class: 'soft small' }, r ? r + '%' : ''), h('span', {}, `${deg(D.temperature_2m_max[i])} / ${deg(D.temperature_2m_min[i])}`));
    })), h('p', { class: 'small soft', style: 'margin-top:8px' }, `${prefs.place.name}. Wind ${wind(weather.current.wind_speed_10m)}, humidity ${weather.current.relative_humidity_2m}%. Met Office forecast. ${weatherError ? weatherError + ' Last updated' : 'Updated'} ${new Date(weather.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`)), 'week');
  }
  if (uk?.news?.length) S.news = part(() => sec('UK news', null, h('div', { class: 'card news' }, uk.news.slice(0, 6).map(n => h('a', { href: C.safeUrl(n.url), target: '_blank', rel: 'noopener' }, n.text))), h('p', { class: 'small soft', style: 'margin-top:8px' }, `From BBC News, collected ${new Date(uk.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}.`)), 'news');
  return out.concat(look.order.filter(k => S[k] && !look.hidden.includes(k)).map(k => S[k]));
}

/* ---------- calendar ---------- */
function calendar() {
  const [y, m] = month.split('-').map(Number), first = new Date(y, m - 1, 1), start = C.addDays(C.keyOf(first), -first.getDay()), now = C.keyOf(new Date());
  const move = n => { month = C.keyOf(new Date(y, m - 1 + n, 1)).slice(0, 7); redraw(); };
  const weeks = Math.ceil((first.getDay() + new Date(y, m, 0).getDate()) / 7), days = Array.from({ length: weeks * 7 }, (_, i) => C.addDays(start, i));
  return [h('header', { class: 'title' }, h('h1', {}, first.toLocaleDateString([], { month: 'long', year: 'numeric' })), h('div', { style: 'display:flex' }, h('button', { class: 'link', onclick: () => { sel = now; month = now.slice(0, 7); redraw(); } }, 'Today'), h('button', { class: 'sq', 'aria-label': 'Previous month', onclick: () => move(-1) }, icon('left')), h('button', { class: 'sq', 'aria-label': 'Next month', onclick: () => move(1) }, icon('right')))),
    h('div', { class: 'grid num' }, days.slice(0, 7).map(k => h('span', { class: 'wd' }, fmtDay(k, { weekday: 'short' }))), days.map(k => {
      const n = C.tasksOn(tasks, k).length;
      return h('button', { class: [n && 'has', !k.startsWith(month) && 'out', k === now && 'today', k === sel && 'sel'].filter(Boolean).join(' '), 'aria-label': `${fmtDay(k)}${n ? `, ${n} task${n > 1 ? 's' : ''}` : ''}`, 'aria-pressed': String(k === sel), onclick: () => { sel = k; month = k.slice(0, 7); redraw(); } }, String(+k.slice(8)));
    })),
    h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, fmtDay(sel))), taskList(sel, 'Nothing planned for this day.')),
    h('button', { class: 'fab', 'aria-label': 'Add task on ' + fmtDay(sel), onclick: () => taskSheet(null, sel) }, icon('plus'))];
}

/* ---------- posts ---------- */
const postOf = p => ({ ...p, ...posts.items[p.id] });
function setPost(id, patch) {
  const o = { ...posts.items[id], ...patch }; for (const k in o) if (o[k] == null || o[k] === false) delete o[k];
  posts.items = { ...posts.items, [id]: o }; save('posts', posts); redraw();
}
const labelOf = p => p.kind === 'L' ? p.label : p.label.split('*').map((s, i) => i % 2 ? h('em', {}, s) : s);
function postRow(p) {
  return h('div', { class: 'task post' + (p.done ? ' done' : '') },
    h('button', { class: 'check', role: 'checkbox', 'aria-checked': String(!!p.done), 'aria-label': 'Posted: ' + P.plainLabel(p.label), onclick: () => setPost(p.id, { done: !p.done }) }, h('i', {}, icon('check'))),
    h('div', { class: 'body' }, h('b', {}, labelOf(p)), p.film && h('p', {}, p.film), h('p', { class: 'small soft' }, P.KINDS[p.kind][1])));
}
function startSheet() {
  open('Start date', h('form', { onsubmit: e => {
    e.preventDefault(); const start = new FormData(e.target).get('start'); if (!start) return;
    posts = { ...posts, start }; save('posts', posts); postDay = Math.max(0, P.planDay(start, C.keyOf(new Date()))); sheet.close(); redraw();
  } }, field('Day 1 is on', 'start', { type: 'date', required: true, value: posts.start }), h('button', { class: 'btn' }, 'Save')));
}
function postsTab() {
  const list = P.POSTS[postDay].map(postOf), n = a => a.filter(p => p.done).length, all = P.POSTS.flat().map(postOf), key = C.addDays(posts.start, postDay);
  const move = d => { postDay += d; redraw(); scrollTo(0, 0); };
  return [h('header', { class: 'title' }, h('h1', {}, `Day ${postDay + 1} of ${P.POSTS.length}`), h('div', { style: 'display:flex' }, h('button', { class: 'sq', 'aria-label': 'Previous day', disabled: postDay === 0, onclick: () => move(-1) }, icon('left')), h('button', { class: 'sq', 'aria-label': 'Next day', disabled: postDay === P.POSTS.length - 1, onclick: () => move(1) }, icon('right')))),
    h('div', { class: 'postsum' }, h('p', { class: 'soft' }, `${fmtDay(key)}. ${n(list)} of ${list.length} posted, ${n(all)} of ${all.length} overall.`), h('progress', { max: list.length, value: String(n(list)), 'aria-label': 'Posted this day' }),
      h('a', { class: 'btn', href: P.PLAN, target: '_blank', rel: 'noopener noreferrer' }, 'Open the private plan'),
      h('a', { class: 'btn alt', href: P.SCRIPTS[postDay], target: '_blank', rel: 'noopener noreferrer' }, `Open the Day ${postDay + 1} scripts`)),
    h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, 'Long video'), h('button', { class: 'link', onclick: startSheet }, 'Start date')), h('div', { class: 'card' }, postRow(list[0]))),
    h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, 'Post these 3 Shorts first')), h('div', { class: 'card' }, list.filter(p => p.first).map(postRow))),
    h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, '7 more Shorts')), h('div', { class: 'card' }, list.filter(p => p.kind !== 'L' && !p.first).map(postRow))),
    h('p', { class: 'sec small soft' }, 'Titles and ideas are on your private Claude pages, in the same order. Sign in to Claude to open them.')];
}

/* ---------- compass ---------- */
let listening = false, turn = 0, gotHeading = false;
function onHeading(e) {
  const hd = C.headingFrom(e, screen.orientation?.angle ?? window.orientation ?? 0); if (hd === null) return;
  gotHeading = true; turn += ((-hd - turn) % 360 + 540) % 360 - 180; // shortest way round
  const r = $('#rose'); if (!r) return;
  r.setAttribute('transform', `rotate(${turn} 150 150)`); $('#deg').textContent = Math.round(hd) % 360 + '°'; $('#card').textContent = C.cardinal(hd); $('#cbtn').hidden = true;
}
async function startCompass() {
  const fail = m => { const n = $('#cnote'); if (n) n.textContent = m; };
  if (!('DeviceOrientationEvent' in window)) return fail('This device has no compass. Open Ui on your phone to use it.');
  if (DeviceOrientationEvent.requestPermission) { try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return fail('Motion access was declined. Close and reopen Ui, then try again.'); } catch { return fail('Tap Start compass to allow motion access.'); } }
  if (!listening) { listening = true; addEventListener('deviceorientationabsolute', onHeading); if (!('ondeviceorientationabsolute' in window)) addEventListener('deviceorientation', onHeading); }
  setTimeout(() => { if (!gotHeading) fail('No compass reading. This device may not have a compass sensor.'); }, 2500);
}
function compass() {
  let ticks = ''; for (let a = 0; a < 360; a += 5) ticks += `<line x1="150" x2="150" y1="${a % 30 ? 24 : 18}" y2="34" stroke-width="${a % 30 ? 1 : 2.500}" transform="rotate(${a} 150 150)"/>`;
  const labels = [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([l, a]) => `<text x="150" y="62" font-size="27" font-weight="650" ${a ? '' : 'style="fill:var(--bad)"'} transform="rotate(${a} 150 150)">${l}</text>`).join('') + [30, 60, 120, 150, 210, 240, 300, 330].map(a => `<text x="150" y="50" font-size="13" transform="rotate(${a} 150 150)">${a}</text>`).join('');
  const box = h('div'); box.innerHTML = `<svg class="dial" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="140" fill="var(--card)"/><g id="rose" transform="rotate(${turn} 150 150)">${ticks}${labels}<path d="M150 88l12 62h-24z" fill="var(--bad)"/><path d="M150 212l12-62h-24z" fill="var(--soft)"/></g><circle cx="150" cy="150" r="5" fill="var(--card)"/><path d="M150 14l-8-13h16z" fill="var(--accent)"/></svg>`;
  if (listening) setTimeout(startCompass);
  return [h('header', { class: 'title' }, h('h1', {}, 'Compass')), h('div', { class: 'compass' }, h('p', { class: 'deg num', id: 'deg' }, '–'), h('p', { id: 'card', style: 'font-size:20px;min-height:30px' }, ''), box.firstChild,
    h('button', { class: 'btn', id: 'cbtn', onclick: startCompass }, 'Start compass'), h('p', { class: 'small soft', id: 'cnote', style: 'margin-top:12px' }, 'Hold your phone flat. Readings are to magnetic north; keep away from metal and magnets.'))];
}

/* ---------- settings ---------- */
function settings() {
  const row = (label, ...c) => h('div', { class: 'row' }, h('span', {}, label), h('span', { style: 'display:flex;flex:none' }, ...c)), btn = (t, fn) => h('button', { class: 'link', onclick: fn }, t), sec = (t, ...k) => h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, t)), ...k);
  const perm = 'Notification' in window ? Notification.permission : 'none', standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return [h('header', { class: 'title' }, h('h1', {}, 'Settings')),
    !standalone && sec('Put Ui on your Home Screen', h('p', { class: 'card pad' }, IOS ? 'In Safari, tap Share, then Add to Home Screen.' : 'Open your browser’s menu, then tap Add to Home screen or Install app.')),
    sec('Weather', h('div', { class: 'card' }, row(prefs.place?.name || 'No place chosen', btn('Change', placeSheet)), row('Temperature', btn(prefs.unit === 'f' ? 'Fahrenheit' : 'Celsius', () => { prefs.unit = prefs.unit === 'f' ? 'c' : 'f'; save('prefs', prefs); redraw(); })))),
    sec('Reminders', h('div', { class: 'card' }, row('Notifications while Ui is open', perm === 'granted' ? 'On' : perm === 'default' ? btn('Turn on', askNotify) : h('span', { class: 'soft' }, perm === 'denied' ? 'Blocked' : 'Unavailable'))), h('p', { class: 'small soft', style: 'margin-top:8px' }, 'To be alerted when Ui is closed, open a task and add it to your phone’s calendar.')),
    look.buddy && sec('Cattings', h('div', { class: 'card' }, row('Hearts', heartRow()), row('Hunger', S.hungerWord(S.hungerNow(hunger))), row('', btn('See his stats', () => go('stats'))), row('Silly thoughts now and then', btn(prefs.thoughts === false ? 'Off' : 'On', () => { prefs.thoughts = prefs.thoughts === false; save('prefs', prefs); redraw(); })), row('Walk around by himself', btn(wanders() ? 'On' : 'Off', () => { prefs.wander = !wanders(); save('prefs', prefs); dressBuddy(); redraw(); })), prefs.wander === undefined && lessMotion.matches && h('p', { class: 'pad small soft' }, 'Off because your phone has Reduce Motion on. Turn it on here to let him walk anyway.'))),
    sec('App shortcuts', h('div', { class: 'card' }, apps.map((a, i) => row(a.name, i > 0 && btn('Move up', () => { [apps[i - 1], apps[i]] = [apps[i], apps[i - 1]]; save('apps', apps); redraw(); }), btn('Edit', () => appSheet(i)))), row('', btn('Add an app', () => appSheet())))),
    backup(),
    h('p', { class: 'sec small soft' }, 'Cattings answers from the WordNet dictionary and Wikipedia. Ask Claude opens claude.ai with your own account. Forecasts use the Met Office model through Open-Meteo. Weather warnings by the Met Office, news by BBC News, history from Wikipedia.')];
}
function backup() { return h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, 'Backup')), h('div', { class: 'stack' }, h('p', { class: 'small soft' }, 'Your tasks and Cattings’ hearts are stored only on this phone. Save a copy now and then.'), h('button', { class: 'btn alt', onclick: () => share(new File([JSON.stringify({ daybook: 1, tasks, apps, posts, hearts, hunger, finds }, null, 1)], 'ui-backup.json', { type: 'application/json' })) }, 'Save a backup'), h('button', { class: 'btn alt', onclick: restore }, 'Restore a backup'))); }
async function askNotify() { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Notifications are on' : 'Notifications are off'); redraw(); }
const REPEATS = [['none', 'Never'], ['daily', 'Every day'], ['weekdays', 'Weekdays'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year']];
const LEADS = [['0', 'At the time'], ['10', '10 minutes before'], ['30', '30 minutes before'], ['60', '1 hour before'], ['off', 'No reminder']];
function restore() {
  const i = h('input', { type: 'file', accept: '.json,application/json' });
  i.onchange = async () => {
    let j, b; try { j = JSON.parse(await i.files[0].text()); b = V.readBackup(j, newId); } catch { b = null; }
    if (!b) return toast('That file isn’t a Ui backup.');
    const ids = new Set(b.tasks.map(t => t.id)), next = { tasks: [...tasks.filter(t => !ids.has(t.id)), ...b.tasks] }, links = V.cleanApps(j.apps), same = x => JSON.stringify(x.map(a => [a.name, a.url]));
    // Shortcuts can lead anywhere, so the owner sees where before they are replaced.
    if (links.length && same(links) !== same(apps) && confirm(`Replace your app shortcuts with these?\n${links.map(a => `${a.name}: ${a.url.slice(0, 60)}`).join('\n')}`)) next.apps = links;
    if (j.posts) next.posts = P.cleanPosts(j.posts); if (j.hearts) next.hearts = H.mergeHearts(hearts, j.hearts);
    const meal = S.cleanHunger(j.hunger); if (j.hunger && meal.at > hunger.at) next.hunger = meal;
    if (j.finds) next.finds = T.mergeFinds(finds, j.finds, C.keyOf(new Date()));
    if (!saveAll(next)) return toast('Nothing was restored: this phone’s storage is full or turned off. Your tasks are as they were.', 8000);
    ({ tasks, apps, posts, hearts, hunger, finds } = { tasks, apps, posts, hearts, hunger, finds, ...next });
    redraw(); toast(`Restored ${b.tasks.length} task${b.tasks.length === 1 ? '' : 's'}${b.skipped ? `. ${b.skipped} couldn’t be read` : ''}`);
  };
  i.click();
}
async function share(file) {
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const url = URL.createObjectURL(file), a = h('a', { href: url, download: file.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 6e4);
}

/* ---------- sheets ---------- */
const sheet = $('#sheet');
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
function open(title, ...kids) { sheet.replaceChildren(h('div', { class: 'head' }, h('h2', {}, title), h('button', { class: 'link', type: 'button', onclick: () => sheet.close() }, 'Cancel')), ...kids.filter(Boolean)); if (!sheet.open) sheet.showModal(); }
const field = (label, name, props = {}) => h('label', {}, label, h('input', { name, ...props }));
const pick = (label, name, opts, v) => h('label', {}, label, h('select', { name }, opts.map(([k, t]) => h('option', { value: k, selected: k === v }, t))));
function taskSheet(t, date = C.keyOf(new Date())) {
  const read = () => { const d = Object.fromEntries(new FormData(form)); return { ...d, title: d.title.trim(), notes: d.notes.trim(), id: t?.id || newId(), done: t?.done || [] }; };
  const store = () => { if (!form.reportValidity()) return null; const n = read(); if (!n.title) { toast('Give the task a name.'); return null; } if (t) tasks[tasks.indexOf(t)] = n; else tasks.push(n); t = n; const kept = save('tasks', tasks); redraw(); return kept ? n : null; };
  const notes = h('textarea', { name: 'notes', rows: 2 }); notes.value = t?.notes || '';
  const form = h('form', { onsubmit: e => { e.preventDefault(); if (store()) { sheet.close(); toast('Task saved'); } } },
    field('Task', 'title', { required: true, maxlength: 200, value: t?.title || '', autocomplete: 'off' }),
    h('div', { class: 'two' }, field('Date', 'date', { type: 'date', required: true, value: t?.date || date }), field('Time (optional)', 'time', { type: 'time', value: t?.time || '' })),
    h('div', { class: 'two' }, pick('Repeat', 'repeat', REPEATS, t?.repeat || 'none'), pick('Remind me', 'lead', LEADS, t?.lead || '0')),
    h('label', {}, 'Notes', notes), h('button', { class: 'btn' }, 'Save task'),
    h('button', { class: 'btn alt', type: 'button', onclick: () => { const n = store(); if (n) { sheet.close(); share(new File([C.toICS([n])], 'ui-task.ics', { type: 'text/calendar' })); } } }, 'Save and add to phone calendar'),
    h('button', { class: 'btn alt', type: 'button', onclick: () => { const n = store(); if (n) { sheet.close(); window.open(C.googleCalUrl(n), '_blank', 'noopener'); } } }, 'Save and add to Google Calendar'),
    t && h('button', { class: 'btn del', type: 'button', onclick: () => { if (confirm(`Delete “${t.title}”${t.repeat !== 'none' ? ' and all its repeats' : ''}?`)) { tasks = tasks.filter(x => x !== t); save('tasks', tasks); sheet.close(); redraw(); toast('Task deleted'); } } }, 'Delete task'));
  open(t ? 'Edit task' : 'New task', form);
}
function appSheet(i) {
  const a = apps[i], form = h('form', { onsubmit: e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(form)), url = C.safeUrl(d.url), name = d.name.trim();
    if (!url || !name) return toast('Enter a name and a working link.');
    const n = { name, url, icon: PRESETS.find(p => p.url === url)?.icon || (a?.url === url ? a.icon : undefined) }; if (a) apps[i] = n; else apps.push(n); save('apps', apps); sheet.close(); redraw();
  } }, !a && h('label', {}, 'Choose an app', h('select', { onchange: e => { const p = PRESETS[e.target.value]; if (p) { form.elements.name.value = p.name; form.elements.url.value = p.url; } } }, h('option', { value: '' }, 'Custom'), PRESETS.map((p, j) => h('option', { value: j }, p.name)))),
    field('Name', 'name', { required: true, maxlength: 24, value: a?.name || '' }), field('Link', 'url', { required: true, value: a?.url || '', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: 'example.com' }),
    h('p', { class: 'small soft' }, 'Use a web address, or sms:, mailto: or tel: followed by a contact to go straight to someone.'), h('button', { class: 'btn' }, 'Save'),
    a && h('button', { class: 'btn del', type: 'button', onclick: () => { apps.splice(i, 1); save('apps', apps); sheet.close(); redraw(); } }, 'Remove shortcut'));
  open(a ? 'Edit shortcut' : 'Add an app', form);
}
function placeSheet() {
  const res = h('div', { class: 'card', style: 'margin-top:14px' }), form = h('form', { onsubmit: async e => {
    e.preventDefault(); res.replaceChildren(h('p', { class: 'pad soft' }, 'Searching…'));
    try {
      const j = await getJSON('https://geocoding-api.open-meteo.com/v1/search?count=6&name=' + encodeURIComponent(form.elements.q.value.trim()));
      res.replaceChildren(...(j.results || []).map(r => { const name = [r.name, r.admin1, r.country_code].filter(Boolean).join(', '); return h('button', { class: 'row', style: 'width:100%;text-align:left', onclick: () => { sheet.close(); setPlace({ name, lat: +r.latitude.toFixed(2), lon: +r.longitude.toFixed(2) }); } }, name); }));
      if (!j.results?.length) res.replaceChildren(h('p', { class: 'pad soft' }, 'No places found. Check the spelling.'));
    } catch { res.replaceChildren(h('p', { class: 'pad soft' }, 'Search isn’t available. Check your connection.')); }
  } }, field('City', 'q', { required: true, enterkeyhint: 'search' }), h('button', { class: 'btn' }, 'Search'));
  open('Weather location', form, h('button', { class: 'btn alt', style: 'margin-top:10px', onclick: () => { sheet.close(); locate(); } }, 'Use my current location'), res);
}

/* ---------- Cattings' hearts ---------- */
let shown = null; // the points last drawn, so new ones can be seen filling up
function heartRow() {
  const l = H.level(hearts.points), was = H.level(Math.min(shown ?? hearts.points, hearts.points)), full = (v, i) => i < v.full ? 100 : i === v.full ? Math.round(v.part * 100) : 0, grew = !lessMotion.matches && shown !== null && hearts.points > shown; shown = hearts.points; const el = h('span', { class: 'hearts', role: 'img', 'aria-label': `${l.full} of 5 hearts, ${l.name}` });
  for (let i = 0; i < 5; i++) {
    const now = full(l, i), before = grew ? full(was, i) : now, e = h('span', { class: 'heart', style: `--full:${before}%` }, icon('heart'), gem()); el.append(e);
    if (now !== before) requestAnimationFrame(() => requestAnimationFrame(() => { e.style.setProperty('--full', now + '%'); beat(e); }));
  }
  return el;
}
let careT, owed = false, asking = false, showCare = null; // owed: a new heart still to celebrate once his move ends.
// showCare: updates his panel while it is open
function floatUp(kind) { // hearts, or his fish, over the spot where he is standing
  if (!buddy || bub.hidden) return; const b = bub.firstChild.getBoundingClientRect(); if (kind !== 'fish') return burst(kind, b, lessMotion.matches);
  const e = h('span', { class: 'float fish', 'aria-hidden': 'true', style: `left:${b.left + b.width * .5}px;top:${b.top + b.height * .41}px` }, icon('fish')); document.body.append(e); setTimeout(() => e.remove(), 2200);
}
// Where his answer to being cared for goes: his panel, his stats page, or nowhere
let statSaid = ''; // kept so a refresh of the page doesn't swallow it
function tellCare(text) { if (showCare) showCare(text); else if (tab === 'stats') { statSaid = text; const s = $('#stats-say'); if (s) s.textContent = text; } else return false; return true; }
function gain(kind) { const r = H.care(hearts, kind, C.keyOf(new Date())); hearts = r.hearts; if (r.counted) save('hearts', hearts); freshStats(); return r; }
// A heart can fill at any minute. It waits until he has finished talking, answering or doing a move.
const settled = () => buddy && !bub.hidden && !document.hidden && !asking && !sheet.open && /^(idle|walk)$/.test(buddy.move);
function newHeart() { // said in his panel if it is open, so the message never covers him
  owed = false; act('cheer'); floatUp('heart'); const m = `A new heart! Now we’re at ${H.level(hearts.points).full} of 5.`; if (!tellCare(m)) toast(`Cattings: ${m}`, 6000);
}
function tend(kind) {
  const wasFull = kind === 'feed' && S.isFull(S.hungerNow(hunger)); if (kind === 'feed' && !wasFull) { hunger = S.feedHunger(hunger); save('hunger', hunger); }
  const r = gain(kind), m = kind === 'feed' ? 'talk' : kind === 'pat' ? 'rub' : Math.random() < .5 ? 'jump' : 'cheer'; hush(); clearTimeout(careT); owed ||= r.grew;
  if (kind === 'feed') floatUp('fish'); else floatUp(r.counted ? kind : 'little');
  act(m); careT = setTimeout(() => { if (kind === 'feed') { if (buddy?.move === 'talk') buddy.rest(); roam?.busy(0); if (!owed) floatUp(r.counted ? 'feed' : 'little'); } if (owed) newHeart(); }, { feed: 1900, pat: 3400, play: 900 }[kind]);
  const list = wasFull ? 'full' : kind; tellCare(J.fresh(J.CARE_LINES[list], list));
}
// Stroking him from side to side is a pat. A plain tap still opens his panel.
function strokes(el) {
  let x = null, far = 0, stroked = false;
  el.addEventListener('pointerdown', e => { x = e.clientX; far = 0; stroked = false; });
  el.addEventListener('pointermove', e => { if (x === null || (e.pointerType === 'mouse' && !e.buttons)) return; far += Math.abs(e.clientX - x); x = e.clientX; if (far > 70 && !stroked) { stroked = true; tend('pat'); } });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => { x = null; });
  el.addEventListener('click', e => { if (stroked) { e.stopImmediatePropagation(); stroked = false; } }, true);
}

/* ---------- Cattings' stats page ---------- */
function statCards() {
  const l = H.level(hearts.points), hungry = Math.round(S.hungerNow(hunger)), today = hearts.day === C.keyOf(new Date()) ? hearts.done : {};
  const sec = (t, side, ...k) => h('section', { class: 'sec' }, h('div', { class: 'head' }, h('h2', {}, t), h('span', { class: 'soft' }, side)), h('div', { class: 'card' }, ...k)), row = (a, b) => h('div', { class: 'row' }, h('span', {}, a), h('span', { class: 'soft', style: 'flex:none' }, b));
  const bar = (label, value) => h('div', { class: 'bar', role: 'meter', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': value }, h('i', { style: `width:${value}%` }));
  const count = k => `${today[k] || 0} of ${H.CARE[k].daily}`;
  return [treat(sec, row), sec('Hearts', l.name, h('div', { class: 'pad big' }, heartRow()), row('Next heart', l.full === 5 ? 'All full' : `${Math.round(l.part * 100)}% there`)),
    sec('Hunger', S.hungerWord(hungry), h('div', { class: 'pad' }, bar(`Hunger, ${S.hungerWord(hungry).toLowerCase()}`, hungry)), row('Last fed', S.ago(hunger.fed))),
    sec('Today', 'What fills his hearts', row('Meals', count('feed')), row('Pats', count('pat')), row('Games', count('play')), row('Minutes together', count('time')))];
}
// One present a day, hidden in one of three boxes, and a shelf that only ever grows
function treat(sec, row) {
  const today = C.keyOf(new Date()), got = T.FINDS.filter(f => finds.got[f.id]), days = T.daysTogether(finds.met, today), open = T.waiting(finds, today); if (open && game?.day !== today) game = T.hide(today);
  return sec('Today’s treat', open ? 'Which box is it in?' : 'Found it!',
    open ? h('div', { class: 'boxes' }, [0, 1, 2].map(i => { const tried = game.tried.includes(i); return h('button', { class: tried ? 'box empty' : 'box', disabled: tried, 'aria-label': `Box ${i + 1}${tried ? ', empty' : ''}`, onclick: () => peek(i) }, icon(tried ? 'boxopen' : 'box')); }))
      : h('p', { class: 'pad soft' }, 'He’s already planning tomorrow’s.'),
    got.length > 0 && h('ul', { class: 'shelf', 'aria-label': 'His shelf' }, got.map(f => h('li', {}, h('button', { 'aria-label': `${f.name}${finds.got[f.id] > 1 ? `, ${finds.got[f.id]} of them` : ''}`, onclick: () => tellCare(`${f.name[0].toUpperCase() + f.name.slice(1)}. ${f.line}`) }, f.art)))),
    row('Presents found', `${got.length} of ${T.FINDS.length}`), row('Days together', String(days)));
}
function peek(i) {
  hush(); const nth = '#stats .box:not(:disabled)';
  if (i !== game.at) { game.tried.push(i); act('think'); tellCare(T.EMPTY[Math.floor(Math.random() * T.EMPTY.length)]); freshStats(); return $(nth)?.focus({ preventScroll: true }); }
  const r = T.openPresent(finds, game.day); if (!r.find || !save('finds', r.finds)) return; finds = r.finds; act(Math.random() < .5 ? 'jump' : 'cheer'); floatUp('treat');
  tellCare(`You found it! ${r.isNew ? 'It’s' : 'It’s another one:'} ${r.find.name}. ${r.find.line}`); freshStats(); $('#stats .shelf button')?.focus({ preventScroll: true });
}
function freshStats() { if (tab === 'stats') $('#stats')?.replaceChildren(...statCards()); }
function stats() {
  const b = (t, k) => h('button', { class: 'btn alt', onclick: () => tend(k) }, t);
  return [h('header', { class: 'title statshead' }, h('button', { class: 'link', onclick: () => go('today') }, 'Back to Today'), h('h1', {}, 'Cattings’ stats')),
    h('section', { class: 'sec' }, h('p', { id: 'stats-say', class: 'say', role: 'status' }, statSaid || S.hungerLine(S.hungerNow(hunger))), h('div', { class: 'three' }, b('Feed', 'feed'), b('Pat', 'pat'), b('Play', 'play'))),
    h('div', { id: 'stats' }, statCards()), h('p', { class: 'sec small soft' }, 'His hearts never go down, even when he’s hungry.')];
}

/* ---------- the 3D helper ---------- */
let buddy = null, roam = null, stageT;
// Walking by himself: the owner's own choice wins. Until they choose, it follows the phone's Reduce Motion setting.
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)'), wanders = () => prefs.wander ?? !lessMotion.matches;
const isNight = () => { const n = new Date(), u = sunTimes(n); return C.phaseOf(n, u.r, u.s) === 'night'; };
const talk = h('section', { id: 'talk', hidden: true, 'aria-label': 'Cattings' }), bub = h('button', { id: 'buddy', 'aria-label': 'Talk to Cattings', 'aria-expanded': 'false', onclick: () => { if (talk.hidden) { openTalk(); act('rub'); } else closeTalk(); } }, h('canvas', { width: 260, height: 300 }));
strokes(bub);
function closeTalk() { showCare = null; asking = false; if (!talk.hidden) hush(); talk.hidden = true; bub.setAttribute('aria-expanded', 'false'); }
const shards = {};
const dict = k => shards[k] ??= fetch(`dict/${k}.json`).then(r => r.ok ? r.json() : null).catch(() => { delete shards[k]; return null; });
async function wiki(q) {
  const u = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: q, gsrlimit: 1, prop: 'extracts|info', inprop: 'url', exintro: 1, explaintext: 1, exsentences: 2, format: 'json', formatversion: 2, origin: '*' });
  const p = (await getJSON('https://en.wikipedia.org/w/api.php?' + u, 1)).query?.pages?.[0]; return p?.extract ? { title: p.title, text: p.extract.replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim(), url: V.webLink(p.fullurl) } : null;
}
function catContext() {
  const now = new Date(), key = C.keyOf(now), hm = `${C.pad(now.getHours())}:${C.pad(now.getMinutes())}`, live = daily.key === key && daily.events?.length, facts = live ? daily.events : FACTS, D = weather?.daily, i = weather ? Math.max(0, sunTimes(now).i) : 0;
  const tasksFor = k => C.tasksOn(tasks, k).map(t => ({ title: t.title, time: t.time && fmtTime(t.time), done: C.isDone(t, k), late: k === key && t.time && t.time < hm }));
  const dayOf = n => D && D.time[n] && { desc: C.weatherOf(D.weather_code[n])[0].toLowerCase(), max: deg(D.temperature_2m_max[n]), min: deg(D.temperature_2m_min[n]), maxC: D.temperature_2m_max[n], rain: D.precipitation_probability_max[n] || 0 };
  return { now, time: fmtTime(hm), date: now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), day: tasksFor(key), tomorrow: tasksFor(C.addDays(key, 1)), news: (uk?.news || []).map(n => n.text), fact: facts[Math.floor(Math.random() * facts.length)], quote: QUOTES[Math.floor(Math.random() * QUOTES.length)], hearts: H.heartLine(hearts.points), hunger: S.hungerLine(S.hungerNow(hunger)), dict, wiki,
    weather: weather && { place: prefs.place.gps ? 'your area' : prefs.place.name.split(',')[0], now: deg(weather.current.temperature_2m), feels: deg(weather.current.apparent_temperature), desc: C.weatherOf(weather.current.weather_code)[0].toLowerCase(), today: dayOf(i), tomorrow: dayOf(i + 1) } };
}
let speakN = 0, mouthT, gestureT;
function speak(text, move) { // moves the mouth, and says it aloud unless muted. A wave, cheer, jump or cheek rub comes first; sleep comes after the words.
  const id = ++speakN, stop = () => { if (id !== speakN) return; speakN++; clearTimeout(mouthT); clearTimeout(gestureT); if (move === 'sleep') act('sleep'); else if (buddy?.move === 'talk') buddy.rest(); };
  const first = ['wave', 'cheer', 'jump', 'rub'].includes(move) && buddy ? buddy.play(move) : 0; clearTimeout(gestureT); if (first) gestureT = setTimeout(() => { if (id === speakN) buddy?.play('talk'); }, first); else buddy?.play('talk');
  clearTimeout(mouthT); mouthT = setTimeout(stop, first + Math.min(20000, 900 + text.length * 62));
  if (prefs.mute || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[“”]/g, '')), v = speechSynthesis.getVoices(); u.lang = 'en-GB'; u.voice = v.find(x => /en[-_]GB/i.test(x.lang)) || null; u.pitch = 1.35; u.rate = 1.02; u.onstart = () => { if (id === speakN) { clearTimeout(mouthT); mouthT = setTimeout(stop, 60000); } }; u.onend = u.onerror = stop; speechSynthesis.speak(u); } catch { /* the words are on screen */ }
}
const hush = () => { speakN++; clearTimeout(mouthT); clearTimeout(gestureT); try { speechSynthesis.cancel(); } catch { /* no voice here */ } buddy?.rest(); };
const askClaude = q => window.open('https://claude.ai/new?q=' + encodeURIComponent(q), '_blank', 'noopener');
function openTalk() {
  const key = C.keyOf(new Date()), all = C.tasksOn(tasks, key), left = all.filter(t => !C.isDone(t, key)).length;
  const hello = 'Meow, I’m Cattings. ' + (left ? `You have ${left} thing${left > 1 ? 's' : ''} left today.` : all.length ? 'Everything is done today.' : 'Nothing is planned today.') + ' Ask me anything.';
  const you = h('p', { class: 'you small soft', hidden: true }), line = h('p', { class: 'say', role: 'status' }, hello), more = h('div', { class: 'chips', hidden: true }); let turn = 0, last = null; // last: his answer before this one, so "another one" makes sense
  const chip = (t, fn) => h('button', { class: 'chip', type: 'button', onclick: fn }, t);
  const answer = a => { if (a.topic === 'help') helped = Date.now(); line.textContent = a.say; more.replaceChildren(...[a.link && h('a', { class: 'chip', href: a.link, ...(!a.link.startsWith('tel:') && { target: '_blank', rel: 'noopener' }) }, a.linkText || 'Read more'), a.ask && chip('Ask Claude', () => askClaude(a.ask))].filter(Boolean)); more.hidden = !more.childNodes.length; talk.classList.toggle('helping', a.topic === 'help'); line.parentNode.scrollTop = 0; }; // helping: only the help and its call button, with nothing hidden
  async function tell(q) {
    const id = ++turn; asking = false; you.textContent = `You: ${q}`; you.hidden = false; more.hidden = true;
    const trouble = help(q); if (trouble) { last = trouble; hush(); return answer(trouble); } // before tasks and tricks, so nothing is added or acted out
    try { if (!prefs.mute) speechSynthesis.speak(new SpeechSynthesisUtterance('')); } catch { /* iPhones only allow a voice that starts from a tap */ }
    const c = C.parseCommand(q);
    if (c?.move) { answer({ say: c.move === 'sleep' ? 'Goodnight…' : 'Watch this!' }); return act(c.move); }
    if (c?.care) return tend(c.care);
    if (c?.tab) { closeTalk(); return go(c.tab); }
    if (c?.task) { const t = { id: newId(), lead: '0', notes: '', done: [], ...c.task }; tasks.push(t); if (!save('tasks', tasks)) { tasks = tasks.filter(x => x !== t); return answer({ say: 'I couldn’t save that. This phone’s storage for Ui is full or turned off.' }); } redraw(); const m = `I’ve added “${c.task.title}” for ${c.task.date === key ? 'today' : fmtDay(c.task.date)}${c.task.time ? ' at ' + fmtTime(c.task.time) : ''}${c.task.repeat === 'daily' ? ', every day' : ''}.`; answer({ say: m }); return speak(m); }
    line.textContent = 'Let me think…'; act('think');
    asking = true; const a = await (async () => reply(q, { ...catContext(), last }))().catch(() => ({ say: 'Sorry, I got in a tangle. Please ask me again.' })).finally(() => { if (id === turn) asking = false; }); if (id !== turn || talk.hidden) return;
    last = a; answer(a); if (a.move === 'quiet') hush(); else speak(a.say, a.move);
  }
  const meter = h('button', { class: 'meter', type: 'button', onclick: () => go('stats') }, heartRow(), h('span', { class: 'small soft' }, H.level(hearts.points).name), h('span', { class: 'link' }, T.waiting(finds, C.keyOf(new Date())) ? 'Find today’s treat' : 'Stats'));
  showCare = text => { turn++; asking = false; you.hidden = true; answer({ say: text }); meter.replaceChildren(heartRow(), h('span', { class: 'small soft' }, H.level(hearts.points).name), h('span', { class: 'link' }, T.waiting(finds, C.keyOf(new Date())) ? 'Find today’s treat' : 'Stats')); };
  const form = h('form', { class: 'ask', onsubmit: e => { e.preventDefault(); const i = form.elements.q, q = i.value.trim(); if (!q) return; i.value = ''; tell(q); } },
    h('div', { class: 'askrow' }, h('input', { name: 'q', 'aria-label': 'Ask or tell Cattings', placeholder: 'Ask me a question', autocomplete: 'off', enterkeyhint: 'send', maxlength: 300 }), h('button', { class: 'send', 'aria-label': 'Send' }, icon('right'))),
    h('div', { class: 'chips' }, chip('Feed', () => tend('feed')), chip('Pat', () => tend('pat')), chip('Play', () => tend('play'))),
    h('div', { class: 'chips' }, chip('My day', () => tell('What are my tasks today?')), chip('Weather', () => tell('What’s the weather?')), chip('News', () => tell('What’s the news?')), chip('Joke', () => tell('Tell me a joke')), chip('Dance', () => act('dance'))),
    h('p', { class: 'small soft' }, 'General questions are looked up on Wikipedia.'));
  const mute = h('button', { class: 'link', type: 'button', onclick: () => { prefs.mute = !prefs.mute; save('prefs', prefs); mute.textContent = prefs.mute ? 'Voice off' : 'Voice on'; if (prefs.mute) hush(); } }, prefs.mute ? 'Voice off' : 'Voice on');
  talk.replaceChildren(h('div', { class: 'talkhead' }, h('b', {}, 'Cattings'), h('span', {}, mute, h('button', { class: 'link', type: 'button', onclick: closeTalk }, 'Close'))), meter, h('div', { class: 'said' }, you, line, more), form); talk.hidden = false; bub.setAttribute('aria-expanded', 'true'); roam?.home();
}
function act(m) {
  if (!buddy || bub.hidden) return; roam?.halt(); const ms = buddy.play(m); roam?.busy(ms); clearTimeout(stageT);
  // Big moves take center stage, then the helper walks back to its corner.
  const big = m === 'dance' || m === 'spin'; bub.classList.toggle('stage', big); if (big) { closeTalk(); stageT = setTimeout(() => bub.classList.remove('stage'), ms); }
}
function praise() {
  const k = C.keyOf(new Date()), all = C.tasksOn(tasks, k).every(t => C.isDone(t, k)); act(all ? 'dance' : 'cheer'); bubble(all ? J.fresh(J.ALL_DONE, 'all') : J.fresh(J.PRAISE, 'praise'), 2600);
}
// A few words over his head. They let taps through, and go at the first touch or by themselves.
let bubbleT, touched = Date.now(), thoughtAt = Date.now() + J.FIRST, helped = 0;
const pop = () => { clearTimeout(bubbleT); $('#bubble')?.remove(); };
function bubble(text, ms) {
  if (!buddy || bub.hidden || !talk.hidden) return; pop(); const b = bub.firstChild.getBoundingClientRect(), e = h('div', { id: 'bubble' }, text); document.body.append(e);
  const w = e.offsetWidth, x = Math.max(10, Math.min(innerWidth - w - 10, b.left + b.width / 2 - w / 2)), above = b.top - e.offsetHeight + 6;
  e.style.left = x + 'px'; e.style.top = (above > 10 ? above : b.bottom) + 'px'; bubbleT = setTimeout(pop, ms);
}
addEventListener('pointerdown', () => { touched = Date.now(); pop(); }, { capture: true, passive: true }); addEventListener('scroll', () => { touched = Date.now(); pop(); }, { passive: true }); addEventListener('keydown', () => { touched = Date.now(); pop(); }, true);
function muse() { // a silly thought of his own, now and then
  const now = Date.now(), typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  if (prefs.thoughts === false || !J.mayThink(now, { due: thoughtAt, touched, helped, free: settled() && talk.hidden && !typing && !owed })) return;
  thoughtAt = J.nextThought(now); const t = J.fresh(J.THOUGHTS, 'thought'); roam?.busy(5000); bubble(t, 6000);
}
function placeBuddy() { bub.hidden = !look.buddy || (!['today', 'calendar', 'stats'].includes(tab)); bub.classList.toggle('up', tab === 'calendar'); document.body.classList.toggle('has-buddy', !bub.hidden); closeTalk(); roam?.home(); buddy?.run(); }
function dressBuddy() { buddy?.set({ night: isNight(), lively: prefs.wander === true }); bub.classList.toggle('lively', prefs.wander === true); if (bub.hidden === !!look.buddy) placeBuddy(); }
async function startBuddy() {
  document.body.append(talk, bub); placeBuddy(); const plain = () => { buddy = null; bub.classList.remove('stage'); bub.classList.add('plain'); bub.replaceChildren(icon('chat')); };
  try { const { createAvatar } = await import('./cat/cat.js'); buddy = createAvatar(bub.firstChild, { onlost: plain }); dressBuddy(); if (!bub.hidden) buddy.play('wave');
    const { createRoam } = await import('./roam.js'); roam = createRoam(bub, buddy, () => wanders() && !bub.hidden && talk.hidden && !sheet.open && !bub.classList.contains('stage'), () => prefs.wander === true); } catch { plain(); }
}
addEventListener('keydown', e => { if (e.key === 'Escape' && !talk.hidden) { closeTalk(); bub.focus(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => dressBuddy());

/* ---------- shell ---------- */
const TABS = [['today', 'Today', 'home', today], ['calendar', 'Calendar', 'cal', calendar], ['posts', 'Posts', 'film', postsTab], ['compass', 'Compass', 'compass', compass], ['settings', 'Settings', 'gear', settings]];
// A part that can't be drawn is left out, so the rest of the page still opens.
function part(draw, name) { try { return draw(); } catch (e) { console.error(name, e); return null; } }
function redraw() {
  const y = scrollY, x = $('.hours')?.scrollLeft; let page; try { page = (tab === 'stats' ? stats : TABS.find(t => t[0] === tab)[3])(); } catch (e) { console.error(e); page = [h('header', { class: 'title' }, h('h1', {}, 'This page couldn’t open')), h('p', { class: 'sec soft' }, 'Your tasks are still saved. Please keep a backup, then close Ui and open it again.'), backup()]; }
  $('#view').replaceChildren(...page.filter(Boolean)); scrollTo(0, y); if (x) $('.hours')?.scrollTo(x, 0);
  $('#tabs').replaceChildren(...TABS.map(([id, name, ic]) => h('button', { 'aria-current': id === tab ? 'page' : null, onclick: () => go(id) }, icon(ic), name)));
}
function go(id) { tab = id; statSaid = ''; redraw(); scrollTo(0, 0); placeBuddy(); }
let sent = load('sent', []); if (!Array.isArray(sent)) sent = [];
function remind() {
  for (const { t, id } of C.dueReminders(tasks, new Date(), sent)) {
    sent = [...sent, id].slice(-200); save('sent', sent);
    const body = 'Due at ' + fmtTime(t.time); toast(`${t.title}. ${body}`, 12000); act('jump'); navigator.vibrate?.(200);
    if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker?.ready.then(r => r.showNotification(t.title, { body, tag: id, icon: 'icons/icon-192.png' })).catch(() => {});
  }
}
let minute = -1, dayKey = C.keyOf(new Date());
function tick() {
  remind(); if (owed && settled()) newHeart(); muse(); const n = new Date(); if (n.getMinutes() === minute) return; const together = minute >= 0; minute = n.getMinutes();
  if (together && !document.hidden && buddy && !bub.hidden && gain('time').grew) { if (settled()) newHeart(); else owed = true; }
  const k = C.keyOf(n); if (k !== dayKey) { if (sel === dayKey) { sel = k; month = k.slice(0, 7); } dayKey = k; refreshDaily(); redraw(); }
  else if (tab === 'today') { const s = $('.sky'), x = $('.hours')?.scrollLeft; s?.replaceWith(part(sky, 'The sky') || ''); buddy?.set({ night: isNight() }); if (x) $('.hours')?.scrollTo(x, 0); }
  freshStats(); if (n.getMinutes() % 15 === 0) refreshUK();
  refreshWeather();
}
addEventListener('look', e => { look = applyLook(e.detail); redraw(); dressBuddy(); });
addEventListener('buddy', e => act(e.detail));
if (['#calendar', '#posts', '#compass', '#stats'].includes(location.hash)) tab = location.hash.slice(1);
redraw(); if (damaged) toast('Some saved tasks were damaged and couldn’t be read. The rest are here.', 9000); tick(); setInterval(tick, 1000); refreshDaily(); refreshWeather(true);
if (location.hash === '#new') taskSheet();
startBuddy().then(() => { if (location.hash === '#cattings') openTalk(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { minute = -1; tick(); refreshDaily(); } });
addEventListener('online', () => { refreshWeather(true); refreshDaily(); });
navigator.storage?.persist?.();
// The app opens from its saved copy, so ask for a newer version each time it is opened or looked at again.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(r => {
  const check = () => { if (!document.hidden && navigator.onLine) r.update().catch(() => {}); };
  check(); document.addEventListener('visibilitychange', check);
}).catch(() => {});
