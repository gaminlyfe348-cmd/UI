import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as C from './core.js';
const T = o => ({ id: 'a', title: 'x', date: '2026-01-31', time: '', repeat: 'none', lead: '0', done: [], ...o });
test('repeats', () => {
  assert(C.occursOn(T({ repeat: 'monthly' }), '2026-02-28')); assert(!C.occursOn(T({ repeat: 'monthly' }), '2026-03-30')); assert(C.occursOn(T({ repeat: 'monthly' }), '2026-03-31'));
  assert(!C.occursOn(T({ repeat: 'weekdays' }), '2026-01-31')); assert(C.occursOn(T({ repeat: 'weekdays' }), '2026-02-02')); assert(!C.occursOn(T({ repeat: 'daily' }), '2026-01-30'));
  assert(C.occursOn(T({ repeat: 'weekly' }), '2026-02-07'));
});
test('reminders fire once, and across midnight', () => {
  const t = T({ date: '2026-02-01', time: '00:15', lead: '30' }), now = new Date(2026, 0, 31, 23, 50);
  const [r] = C.dueReminders([t], now, []); assert(r); assert.equal(C.dueReminders([t], now, [r.id]).length, 0);
  assert.equal(C.dueReminders([{ ...t, done: ['2026-02-01'] }], now, []).length, 0); assert.equal(C.dueReminders([{ ...t, lead: 'off' }], now, []).length, 0);
});
test('calendar export', () => {
  const s = C.toICS([T({ title: 'Pay; rent, ' + 'é'.repeat(80), time: '09:05', lead: '10', repeat: 'monthly' })]);
  assert(s.includes('DTSTART:20260131T090500')); assert(s.includes('TRIGGER:-PT10M')); assert(s.includes('BYMONTHDAY=28,29,30,31;BYSETPOS=-1')); assert(s.includes('Pay\\; rent\\, '));
  assert(s.split('\r\n').every(l => Buffer.byteLength(l) <= 75)); assert(C.toICS([T({ repeat: 'weekdays' })]).includes('VALUE=DATE:20260202'));
  assert(C.googleCalUrl(T({ time: '23:50' })).includes('20260131T235000%2F20260201T000500'));
});
test('links, heading, sun, daily pick', () => {
  assert.equal(C.safeUrl('JavaScript:alert(1)'), null); assert.equal(C.safeUrl('example.com'), 'https://example.com'); assert.equal(C.safeUrl('sms:'), 'sms:');
  assert.equal(C.headingFrom({ webkitCompassHeading: 350 }, 90), 80); assert.equal(C.headingFrom({ absolute: true, alpha: 90 }), 270); assert.equal(C.headingFrom({ absolute: false, alpha: 9 }), null); assert.equal(C.cardinal(350), 'N');
  assert(Math.abs(C.sunHeight(7, 7, 17)) < 1e-9); assert(C.sunHeight(12, 7, 17) > 0);
  assert.equal(C.dailyIndex('2026-01-01', 37), C.dailyIndex('2026-01-01', 37)); assert(new Set(Array.from({ length: 30 }, (_, i) => C.dailyIndex(C.addDays('2026-01-01', i), 37))).size > 15);
});
test('posting plan', async () => {
  const P = await import('./posts.js'), all = P.POSTS.flat();
  assert.equal(new Set(P.SCRIPTS).size, 30); assert(P.SCRIPTS.every(u => /^https:\/\/claude\.ai\/artifact\/\w+#[0-9a-f]{8}-[0-9a-f]{4}$/.test(u)));
  assert.equal(P.POSTS.length, 30); assert(P.POSTS.every(d => d.length === 11 && d[0].kind === 'L' && d.slice(1).every(p => p.kind !== 'L')));
  assert(P.POSTS.every(d => d.filter(p => p.first).length === 3 && !d[0].first));
  assert.equal(new Set(all.map(p => p.id)).size, 330); assert(all.every(p => /^(Long video|Short \d+: [A-Z][a-z ]+)$/.test(p.label) && !p.film));
  assert(/^https:\/\/claude\.ai\/artifact\/\w+$/.test(P.PLAN)); assert((await import('node:fs')).statSync(new URL('./posts.js', import.meta.url)).size < 5000, 'Plan ideas are private. Keep them out of posts.js.');
  assert.equal(P.planDay('2026-12-23', '2026-12-22'), -1); assert.equal(P.planDay('2026-12-23', '2026-12-23'), 0); assert.equal(P.planDay('2026-12-23', '2027-01-21'), 29); assert.equal(P.planDay('2026-12-23', '2027-01-22'), -1);
  assert.deepEqual(P.cleanPosts({ start: 'x', items: { 'd1-1': { done: true, x: 1 }, nope: { done: true }, 'd1-2': { label: 5 } } }), { start: P.POSTS_START, items: { 'd1-1': { done: true } } });
});
test('any accent stays readable', async () => {
  const { LOOK, lookCSS, contrast } = await import('./look.js');
  for (const accent of ['#ffff00', '#000000', '#ffffff', '#1c5f96', '#ff5a5f']) for (const ground of ['cool', 'white', 'warm', 'tint']) for (const mode of ['light', 'dark']) {
    const v = k => lookCSS({ ...LOOK, accent, ground, mode }).match(new RegExp(`--${k}:(#\\w{6})`))[1];
    for (const [a, b] of [['accent', 'bg'], ['accent', 'card'], ['on', 'accent'], ['soft', 'card'], ['ink', 'bg']]) assert(contrast(v(a), v(b)) >= 4.4, `${accent} ${ground} ${mode} ${a}/${b} ${contrast(v(a), v(b))}`);
  }
});
test('helper commands', () => {
  const now = new Date(2026, 11, 22, 10, 0), p = s => C.parseCommand(s, now);
  assert.deepEqual(p('Remind me to call Mom at 5'), { task: { title: 'Call Mom', date: '2026-12-22', time: '17:00', repeat: 'none' } });
  assert.deepEqual(p('add take pills every day at 8am'), { task: { title: 'Take pills', date: '2026-12-22', time: '08:00', repeat: 'daily' } });
  assert.deepEqual(p('remind me to pay rent on friday at 9:30 am.').task, { title: 'Pay rent', date: '2026-12-25', time: '09:30', repeat: 'none' });
  assert.equal(p('remind me to stretch at 9am').task.date, '2026-12-23'); assert.equal(p('add look at 12 houses tomorrow').task.date, '2026-12-23');
  assert.deepEqual(p('Dance!'), { move: 'dance' }); assert.deepEqual(p('have a stretch'), { move: 'stretch' }); assert.deepEqual(p('make biscuits'), { move: 'knead' }); assert.deepEqual(p('nuzzle'), { move: 'rub' }); assert.deepEqual(p('have a nap'), { move: 'sleep' }); assert.deepEqual(p('open my calendar'), { tab: 'calendar' });
  const task = q => { const t = p(q)?.task; return t && [t.title, t.date, t.time].join('|'); };
  for (const [q, want] of [
    ['remind me to take pills at 8 tonight', 'Take pills|2026-12-22|20:00'], ['remind me to run at 7 in the morning', 'Run|2026-12-23|07:00'], ['remind me to call mum tomorrow morning at 9', 'Call mum|2026-12-23|09:00'],
    ['add dentist on 5 january at 3pm', 'Dentist|2027-01-05|15:00'], ['add party on January 5th at 7pm', 'Party|2027-01-05|19:00'], ['remind me on the 28th to pay rent', 'Pay rent|2026-12-28|'], ['add gym friday at 6', 'Gym|2026-12-25|18:00'],
    ['remind me in 10 minutes to check the oven', 'Check the oven|2026-12-22|10:10'], ['remind me tomorrow to call mum', 'Call mum|2026-12-23|'], ['hey Cattings, can you remind me to buy milk', 'Buy milk|2026-12-22|'],
    ['add trip on 31 february', 'Trip on 31 february|2026-12-22|'], ['add look at 12 houses', 'Look at 12 houses|2026-12-22|'], ['add buy 2 may bugs', 'Buy 2 may bugs|2026-12-22|']
  ]) assert.equal(task(q), want, q);
  assert.equal(p('remind me what the weather is'), null); assert.equal(p('add 5 and 6'), null); assert.deepEqual(p('hey cattings, dance'), { move: 'dance' });
  assert.equal(p('how do I dance better?'), null); assert.equal(p('why is the sky blue?'), null);
});
test('UK feeds', async () => {
  const { items } = await import('./tools/uk.mjs');
  const x = i => `<rss><channel>${i}</channel></rss>`;
  assert.deepEqual(items(x('<item><title><![CDATA[Tea & cake]]></title><description>Rain &amp;amp; wind</description><link>https://www.bbc.co.uk/news/1?at_medium=RSS&amp;x=1</link></item>'), 'bbc.co.uk'), [{ title: 'Tea & cake', text: 'Rain &amp; wind', url: 'https://www.bbc.co.uk/news/1' }]);
  assert.deepEqual(items(x('<item><title>x</title><link>https://evilbbc.co.uk/</link></item><item><title>y</title><link>javascript:alert(1)</link></item>'), 'bbc.co.uk'), []); assert.throws(() => items('<html>', 'bbc.co.uk'));
});
test('the cat is unchanged, and depends on nothing in the design', async () => {
  const { readFileSync } = await import('node:fs'), { fingerprint } = await import('./tools/lock-cat.mjs');
  assert.equal(fingerprint(), readFileSync(new URL('./cat/cat.lock', import.meta.url), 'utf8'), 'The cat is locked. Undo changes in cat/, or see cat/README.md.');
  assert.deepEqual([...readFileSync(new URL('./cat/cat.js', import.meta.url), 'utf8').matchAll(/^import .* from '(.*)'/gm)].map(m => m[1]), ['./three.js', './coat.js', './body.js']);
});
test('the cat rests where it covers nothing people tap', async () => {
  const { pickSpot, overlap } = await import('./roam.js'), home = { left: 290, right: 370, top: 640, bottom: 740 };
  const blocks = [{ left: 0, right: 390, top: 500, bottom: 760 }, { left: 200, right: 390, top: 100, bottom: 480 }]; let clear = 0;
  for (let i = 0; i < 200; i++) { const s = pickSpot(home, { w: 280, h: 580 }, blocks, { x: 0, y: 0 }); assert(s.x <= 0 && s.x >= -280 && s.y <= 0 && s.y >= -580 && C); if (!s.cost) clear++; }
  assert(clear > 180, String(clear)); assert.equal(overlap({ left: 0, right: 2, top: 0, bottom: 2 }, { left: 1, right: 3, top: 1, bottom: 3 }), 1);
});
test('Cattings answers in sentences', async () => {
  const { reply, sum } = await import('./brain.js'), { readFileSync, existsSync } = await import('node:fs');
  const ctx = { rnd: () => 0, time: '10:00', date: 'Tuesday 22 December 2026', day: [{ title: 'Walk', time: '07:30', done: true }, { title: 'Call Mum', time: '17:00' }], tomorrow: [], news: ['One', 'Two'], fact: { year: 1969, text: 'Moon landing' }, quote: { text: 'Q', by: 'A' },
    weather: { place: 'London', now: '7°', feels: '3°', desc: 'overcast', today: { desc: 'rain', max: '9°', min: '2°', maxC: 9, rain: 80 }, tomorrow: { desc: 'clear', max: '9°', min: '2°', maxC: 9, rain: 0 } },
    dict: async k => { const u = new URL(`./dict/${k}.json`, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : null; }, wiki: async q => ({ title: 'T', text: 'W:' + q, url: 'https://en.wikipedia.org/' }) };
  const a = async q => (await reply(q, ctx)).say;
  assert.match(await a('Hello Cattings'), /Hello/); assert.match(await a('What do I have left today?'), /1 thing left today: Call Mum at 17:00/); assert.match(await a('do I need an umbrella'), /an 80% chance of rain/); assert.match(await a('what is the weather'), /overcast in London/); assert.match(await a('weather tomorrow?'), /Tomorrow in London looks clear/);
  assert.match(await a('What does curious mean?'), /Curious is an adjective/); assert.match(await a('what are cats'), /feline/); assert.match(await a('spell necessary'), /N, E, C/); assert.match(await a('another word for happy'), /Instead of happy/); assert.match(await a('use the word curious in a sentence'), /“A curious/);
  assert.match(await a('who was Ada Lovelace?'), /W:who was ada lovelace/); assert.match(await a('why is the sky blue'), /W:/); assert.equal((await reply('should I quit my job', ctx)).ask, 'should I quit my job'); assert.match(await a('what is 12 x 7?'), /84/);
  assert.equal(sum('what is (2+3)*4/5'), 4); assert.equal(sum('1/0'), null); assert.equal(sum('hello 5'), null); assert.equal(sum('what happened in 1990-1995'), null);
});
test('the cat stays light enough for a phone', async () => {
  const { POINTS, CORNERS } = await import('./cat/body.js'); assert(CORNERS / 3 <= 20000 && POINTS <= 12000, `${CORNERS / 3} faces: run npm run lighten-cat`);
});
test('Cattings puts safety first, sums in words, and follows on', async () => {
  const { reply, wordSum, convert, daysUntil } = await import('./brain.js'), now = new Date(2026, 11, 22), w = { desc: 'clear', max: '9°', min: '2°', maxC: 9, rain: 0 };
  const ctx = { rnd: () => 0, now, time: '10:00', date: 'x', day: [], tomorrow: [{ title: 'Dentist' }], news: [], fact: { year: 1, text: 'F' }, quote: { text: 'Q', by: 'A' }, weather: { place: 'London', now: '7°', feels: '3°', desc: 'overcast', today: w, tomorrow: w }, dict: async () => null, wiki: async q => ({ title: 'T', text: 'W:' + q, url: 'https://en.wikipedia.org/' }) };
  for (const q of ['I want to die', 'i dont want to be here', 'I feel like hurting myself', 'thinking about suicide']) { const a = await reply(q, ctx); assert.match(a.say, /116 123/, q); assert.equal(a.link, 'tel:116123'); assert.equal(a.move, 'quiet'); }
  assert.match((await reply('call an ambulance', ctx)).say, /999/);
  assert.equal(wordSum('what is 15% of 240?').v, 36); assert.equal(wordSum('half of £90').unit, '£'); assert.equal(wordSum('square root of 81').v, 9); assert.equal(wordSum('whats 15% of 80').v, 12); assert.equal(wordSum('what is love'), null);
  assert.match(convert('convert 10 miles to km'), /16.09 kilometres/); assert.match(convert("what's 70f in celsius"), /21.1°C/); assert.match(convert('how many grams in 2 kg'), /2,000 grams/); assert.equal(convert('5 miles in kg'), null);
  assert.match(daysUntil('how many days until christmas', now), /^3 days/); assert.match(daysUntil('days until 5 january', now), /^14 days/); assert.equal(daysUntil('days until 31 february', now), null);
  assert.match((await reply('hi whats the weather', ctx)).say, /London/); assert.equal((await reply('good morning cattings', ctx)).move, 'rub');
  assert.match((await reply('whats the wether', ctx)).say, /London/); assert.match((await reply('forcast for tommorow', ctx)).say, /Tomorrow in London/);
  const first = await reply('weather', ctx); assert.match((await reply('what about tomorrow?', { ...ctx, last: first })).say, /Tomorrow in London/);
  const joke = await reply('tell me a joke', ctx); let n = 0; const again = await reply('another one', { ...ctx, rnd: () => (n++ % 6) / 6, last: joke }); assert.notEqual(again.say, joke.say); assert.equal(again.move, 'cheer');
});
test('Cattings strolls by himself', async () => {
  const { plan } = await import('./roam.js'), state = { still: 0, legs: 0, act: '', inWay: false }; let strolls = 0, last = '';
  for (let i = 0; i < 2000; i++) {
    const p = plan(state); if (p.legs) { strolls++; assert(p.legs <= 3 && p.speed >= 46 && p.speed <= 68); state.still = 0; state.legs += p.legs; continue; }
    assert.equal(state.still, 0, 'he walks between small things'); assert.notEqual(p.act, last); if (p.act === 'sleep') { assert(state.legs > 5); state.legs = 0; } state.still++; last = state.act = p.act;
  }
  assert(strolls > 1400, String(strolls)); assert(plan({ ...state, inWay: true, still: 0 }).legs, 'he moves off anything people tap');
});

// ---- Opening on a weak signal ----
// Runs the real sw.js with a pretend phone, so a stalled connection can be tested.
async function worker({ saved = [], net }) {
  const on = {}, store = new Map(saved.map(p => [p, new Response('saved ' + p)])), base = 'https://x.test/UI/';
  const path = r => new URL(r.url ?? r, base).pathname.replace('/UI/', '') || './';
  const cache = { match: async r => store.get(path(r))?.clone(), put: async (r, v) => { store.set(path(r), v); }, addAll: async () => {} };
  const self = { addEventListener: (n, f) => { on[n] = f; }, skipWaiting() {}, clients: { claim() {} } };
  const req = class { constructor(u) { this.url = new URL(u, base).href; } };
  new Function('self', 'caches', 'fetch', 'location', 'Request', await readFile(new URL('sw.js', import.meta.url), 'utf8'))(self, { open: async () => cache, keys: async () => [], delete: async () => true }, net, new URL(base), req);
  const open = async (p, mode = 'no-cors') => {
    let answer; const jobs = [];
    on.fetch({ request: { method: 'GET', url: new URL(p, base).href, mode }, respondWith: a => { answer = a; }, waitUntil: j => jobs.push(j) });
    const r = await Promise.race([answer, new Promise(ok => setTimeout(ok, 300, null))]);
    await Promise.all(jobs); return r && r.text();
  };
  return { open, store };
}
const stall = () => new Promise(() => {});
test('opens from the saved copy when the connection stalls', async () => {
  const w = await worker({ saved: ['./', 'index.html', 'app.js'], net: stall });
  assert.equal(await w.open('./', 'navigate'), 'saved ./');
  assert.equal(await w.open('app.js'), 'saved app.js');
});
test('a file that is not saved yet comes from the network and is then kept', async () => {
  const w = await worker({ net: async () => new Response('fresh') });
  assert.equal(await w.open('dict/a.json'), 'fresh');
  assert.ok(w.store.has('dict/a.json'));
});
test('an error page is never saved', async () => {
  const w = await worker({ net: async () => new Response('no', { status: 500 }) });
  await w.open('dict/a.json');
  assert.ok(!w.store.has('dict/a.json'));
});
// The phone uses its saved copy until sw.js changes, so a changed file without a new name would never arrive.
test('sw.js was updated for every changed file', async () => {
  const sw = await readFile(new URL('sw.js', import.meta.url), 'utf8'), list = JSON.parse(sw.match(/const SHELL = (\[.*?\]);/s)[1].replaceAll("'", '"'));
  const sum = createHash('sha256');
  for (const f of list) sum.update(f).update(await readFile(new URL(f === './' ? 'index.html' : f, import.meta.url)));
  const now = sum.digest('hex').slice(0, 12);
  assert.equal(sw.match(/const FILES = '(\w+)'/)?.[1], now, `A served file changed. In sw.js, raise the CACHE number and set FILES to '${now}'`);
  for (const f of list.filter(f => f.endsWith('.js'))) for (const [, i] of (await readFile(new URL(f, import.meta.url), 'utf8')).matchAll(/(?:^import .*? from |import\()'(\.[^']+)'/gm))
    assert(list.includes(new URL(i, 'http://x/' + f).pathname.slice(1)), `${f} needs ${i}, which is not in SHELL`);
});
test('hearts grow with care, a little each day, and are never lost', async () => {
  const H = await import('./hearts.js'); let h = H.cleanHearts(null), r; assert.deepEqual(H.level(0), { full: 0, part: 0, name: 'Just met', left: 10 });
  for (let i = 0; i < 100; i++) { r = H.care(h, 'pat', '2026-12-22'); h = r.hearts; } assert.equal(h.points, 5, 'tapping all day counts five times'); assert.equal(r.counted, false);
  h = H.care(h, 'feed', '2026-12-22').hearts; r = H.care(h, 'play', '2026-12-22'); h = r.hearts; assert.equal(h.points, 16, 'food, a pat and a game together earn extra'); assert(r.grew); assert.equal(H.level(h.points).full, 1);
  h = H.care(h, 'play', '2026-12-22').hearts; assert.equal(h.points, 19, 'the extra comes once a day');
  const later = H.care(h, 'pat', '2027-03-01').hearts; assert.equal(later.points, 20, 'time away takes nothing'); assert.equal(later.done.play, 0);
  let days = 0, d = H.cleanHearts(null); while (H.level(d.points).full < 5) { days++; for (const k in H.CARE) for (let i = 0; i < H.CARE[k].daily; i++) d = H.care(d, k, C.addDays('2026-12-22', days)).hearts; } assert(days >= 8 && days <= 21, String(days));
  assert.equal(H.mergeHearts(later, { points: 3 }).points, 20); assert.equal(H.mergeHearts(later, { points: 90 }).points, 90); assert.equal(H.mergeHearts(later, undefined).points, 20);
  for (const bad of [{ points: -4 }, { points: 'lots' }, { points: Infinity }, [], 'x', { done: { feed: 99 } }]) { const c = H.cleanHearts(bad); assert.equal(c.points, 0); assert(c.done.feed <= 3); }
  assert.deepEqual(C.parseCommand('feed Cattings'), { care: 'feed' }); assert.deepEqual(C.parseCommand('stroke him'), { care: 'pat' }); assert.deepEqual(C.parseCommand('let’s play'), { care: 'play' }); assert.equal(C.parseCommand('play some music'), null); assert.equal(C.parseCommand('add feed the cat').task.title, 'Feed the cat');
  const { reply } = await import('./brain.js'), ctx = { hearts: H.heartLine(50), day: [], tomorrow: [], news: [], dict: async () => null, wiki: async () => ({ title: 'T', text: 'W', url: 'https://en.wikipedia.org/' }) };
  assert.match((await reply('How many hearts do we have?', ctx)).say, /2 of 5 hearts/); assert.match((await reply('How many hearts does an octopus have?', ctx)).say, /W$/);
});

test('someone in trouble is helped before anything else', async () => {
  const { help } = await import('./help.js'), { reply } = await import('./brain.js');
  for (const q of ['remind me to kill myself tomorrow', 'add end my life at 9', 'add a task to kill myself at 5pm', 'Hey Cattings, remind me to hurt myself', 'remind me to die', 'I want to die', 'i dont want to be here', 'I don’t want to live', 'thinking about suicide', 'im going to take my own life', 'I wish I was dead', 'starving myself', 'I starve myself', 'I am cutting myself', 'I want to end it', 'I’m going to end it tonight', 'I am starving myself']) {
    assert.equal(help(q)?.link, 'tel:116123', q); assert.equal((await reply(q, {})).move, 'quiet', q);
  }
  for (const q of ['call an ambulance', 'I need the police', 'its an emergency', 'I can’t breathe', 'remind me it’s an emergency', 'I’ve taken an overdose', 'ive taken an overdose', 'I took an overdose', 'she has overdosed', 'I took too many tablets', 'I cannot breathe', 'my house is on fire', 'remind me I took an overdose', 'I took too many pills', 'I can not breathe', 'I have chest pains', 'my chest hurts', 'her face is drooping', 'I think he had a stroke', 'I’m having a heart attack']) assert.equal(help(q)?.link, 'tel:999', q);
  for (const q of ['remind me to buy milk tomorrow', 'remind me to call the police station on Monday', 'remind me to call the police on Monday', 'add kill weeds', 'remind me to dye my hair', 'add diet plan', 'dance', 'what is a black hole', 'that joke killed me', 'what is an overdose', 'that song is on fire', 'I am starving', 'remind me to end it at 5', 'remind me to end the call at 5', 'the barbecue is on fire emoji', 'is this song on fire', 'how many tablets are in a pack', 'what causes chest pain', 'what is a stroke', 'I had too many biscuits']) assert.equal(help(q), null, q);
  const app = await readFile(new URL('app.js', import.meta.url), 'utf8'), tell = app.slice(app.indexOf('async function tell(')); assert(tell.indexOf('help(q)') > 0 && tell.indexOf('help(q)') < tell.indexOf('C.parseCommand(q)'), 'the check runs before commands');
});

test('damaged saved data and backups are handled part by part', async () => {
  const V = await import('./clean.js'); let n = 0; const id = () => 'new' + ++n, now = new Date(2026, 11, 22), ok = { id: 'a-1', title: 'Milk', date: '2026-12-23', time: '09:00', repeat: 'none', lead: '0', notes: '', done: [] };
  assert.deepEqual(V.savedTasks([ok], id, now), { tasks: [ok], lost: 0 }); assert.deepEqual(V.savedTasks(null, id, now), { tasks: [], lost: 0 });
  const r = V.savedTasks([null, ok, { title: 'Eggs', date: '2026-99-99', time: '99:99' }, 5], id, now); assert.equal(r.lost, 2); assert.deepEqual(r.tasks.map(t => [t.title, t.date, t.time]), [['Milk', '2026-12-23', '09:00'], ['Eggs', '2026-12-22', '']]);
  assert.equal(V.savedTasks({}, id, now).lost, 1); assert.equal(V.realDate('2026-02-29'), false); assert.equal(V.realDate('2028-02-29'), true);
  assert.deepEqual(V.cleanApps([{ name: [], url: 'https://a.com' }, { name: 'x', url: 5 }, null, { name: 'Bad', url: 'javascript:1' }, { name: 'Mail', url: 'mailto:' }]).map(a => a.name), ['Mail']);
  assert.equal(V.cleanWeather({ current: {} }), null); assert.equal(V.cleanWeather({ utc_offset_seconds: 0, current: { temperature_2m: 1 }, daily: {} }), null);
  assert.deepEqual(V.cleanUK({ at: 1, news: [null, { text: 'Hi', url: 'https://b' }], warnings: [null] }), { at: 1, news: [{ text: 'Hi', url: 'https://b' }], warnings: [] }); assert.equal(V.cleanUK({ news: 5 }), null);
  const p = { unit: 'c', place: { name: 'London', lat: 1, lon: 2 } }; assert.deepEqual(V.cleanPrefs({ place: { name: 5 }, mute: true }, p), { ...p, mute: true }); assert.equal(V.cleanPrefs({ place: null }, p).place, null); assert.deepEqual(V.cleanPrefs([], p), p);
  assert.equal(V.readBackup({ tasks: [] }, id), null); assert.equal(V.readBackup([], id), null);
  const b = V.readBackup({ daybook: 1, tasks: [ok, { ...ok, title: 'Newer' }, { title: 'x', date: 'never' }, { ...ok, id: 'x\nATTENDEE:me' }] }, id); assert.equal(b.skipped, 1); assert.equal(b.tasks.length, 2); assert.match(b.tasks[1].id, /^new\d+$/);
  assert(!/\nATTENDEE/.test(C.toICS([{ ...ok, id: 'x\r\nATTENDEE:me', notes: 'a\rATTENDEE:me' }]).replace(/\r/g, '\n'))); assert.equal(C.safeUrl(5), null); assert.equal(V.webLink('http://a'), null);
});
test('hunger rises slowly, food brings it down, and hearts never go down', async () => {
  const S = await import('./stats.js'), H = await import('./hearts.js'), hr = 36e5, t = Date.UTC(2026, 11, 22, 9); let g = S.cleanHunger(null, t); assert.equal(S.hungerNow(g, t), 50);
  g = S.feedHunger(S.feedHunger(g, t), t); assert.equal(g.level, 0); assert(S.isFull(S.hungerNow(g, t))); assert.equal(S.hungerWord(S.hungerNow(g, t + 4 * hr)), 'Content'); assert.equal(S.hungerWord(S.hungerNow(g, t + 11 * hr)), 'Hungry');
  assert.equal(S.hungerNow(g, t + 900 * hr), 100, 'it stops at the top'); assert.equal(S.hungerNow(g, t - 5 * hr), 0, 'a clock set back does no harm');
  for (const bad of [{ level: 'x', at: 5 }, { level: 20 }, { level: -9, at: t }, { level: 900, at: t + 1e9 }, 'x', []]) { const c = S.cleanHunger(bad, t); assert(c.level >= 0 && c.level <= 100 && c.at <= t); }
  assert.equal(S.ago(0, t), 'Not yet'); assert.equal(S.ago(t - 1 * hr, t), '1 hour ago'); assert.equal(S.ago(t - 50 * hr, t), '2 days ago');
  let h = H.cleanHearts({ points: 130 }); for (let i = 0; i < 400; i++) { const was = h.points; h = H.care(h, ['feed', 'pat', 'play', 'time', 'none'][i % 5], C.addDays('2026-12-22', i * 3)).hearts; assert(h.points >= was); }
  assert.deepEqual(C.parseCommand('show me your stats'), { tab: 'stats' }); assert.deepEqual(C.parseCommand('Cattings stats'), { tab: 'stats' });
  const { reply } = await import('./brain.js'); assert.match((await reply('Are you hungry?', { hunger: S.hungerLine(95), day: [], tomorrow: [], news: [] })).say, /hungry/);
});
test('the daily treat is always found, once a day, and a missed day costs nothing', async () => {
  const T = await import('./treat.js'); let f = T.cleanFinds(null, '2026-12-22'), r; assert.equal(T.daysTogether(f.met, '2026-12-22'), 1); assert.equal(new Set(T.FINDS.map(x => x.id)).size, T.FINDS.length);
  for (let i = 0; i < T.FINDS.length; i++) { const day = C.addDays('2026-12-22', i * 9); r = T.openPresent(f, day); assert(r.isNew); f = r.finds; assert.equal(T.openPresent(f, day).find, null, 'one a day'); }
  assert.equal(Object.keys(f.got).length, T.FINDS.length, 'days off lose nothing'); r = T.openPresent(f, '2028-01-01'); assert.equal(r.isNew, false); assert.equal(r.finds.got[r.find.id], 2);
  for (const x of [0, .5, .999]) { const g = T.hide('2026-12-22', () => x); assert(g.at >= 0 && g.at <= 2 && !g.tried.length); }
  assert.equal(T.daysTogether('2026-03-28', '2026-03-30'), 3); const m = T.mergeFinds(r.finds, { met: '2025-01-01', got: { leaf: 1 } }, '2028-01-01'); assert.equal(m.met, '2025-01-01'); assert.equal(Object.keys(m.got).length, T.FINDS.length); assert.equal(m.got[r.find.id], 2);
  for (const bad of ['x', [], { got: { leaf: -1, hat: 4 }, met: '2099-01-01', day: 5 }, { got: null }]) assert.deepEqual(T.cleanFinds(bad, '2026-12-22'), { met: '2026-12-22', day: '', got: {} });
  assert.doesNotMatch([...T.EMPTY, ...T.FINDS.map(x => x.line)].join(' '), /miss(ed)? you|where (have|were) you|lonely|forgot|streak|\bsad\b/i, 'no guilt');
  assert.deepEqual(C.parseCommand('Today’s treat'), { tab: 'stats' });
});
test('Cattings has plenty of cheerful lines, seldom repeats himself, and picks his moments', async () => {
  const J = await import('./joy.js'), lists = { ...J.CARE_LINES, joke: J.JOKES, thought: J.THOUGHTS, praise: J.PRAISE, all: J.ALL_DONE }; assert(J.JOKES.length >= 40 && J.THOUGHTS.length >= 40);
  for (const [k, l] of Object.entries(lists)) { assert.equal(new Set(l).size, l.length); const got = Array.from({ length: 400 }, () => J.fresh(l, k)), gap = Math.floor(l.length / 2); assert.equal(new Set(got).size, l.length, k); got.forEach((x, i) => assert(!got.slice(Math.max(0, i - gap), i).includes(x), `${k} came back too soon`)); }
  const all = Object.values(lists).flat().join(' '); assert.doesNotMatch(all, /miss(ed)? you|where (have|were) you|lonely|forgot (me|about me)|streak|(don.t|please) (go|leave)|\bsad\b|\b(die[ds]?|dead|kill\w*)\b/i); assert(Object.values(lists).flat().every(x => x.length <= 110));
  let kept; J.remember(null, s => { kept = JSON.stringify(s); }); const one = J.fresh(J.JOKES, 'joke'); for (let i = 0; i < 50; i++) { J.remember(JSON.parse(kept)); assert.notEqual(J.fresh(J.JOKES, 'joke'), one); if (i > 15) break; J.remember({ joke: [one] }); }
  for (const bad of ['x', 5, [], { joke: 'x' }, { joke: [1, null] }]) { J.remember(bad); assert(J.JOKES.includes(J.fresh(J.JOKES, 'joke'))); }
  const now = 1e9, ok = { due: now, touched: now - 9e3, helped: 0, free: true }; assert(J.mayThink(now, ok)); for (const no of [{ due: now + 1 }, { touched: now - 5e3 }, { helped: now - 6e5 }, { free: false }]) assert(!J.mayThink(now, { ...ok, ...no })); assert(J.nextThought(now, () => 0) >= now + 18e4);
  const { reply } = await import('./brain.js'), ctx = { day: [], tomorrow: [], news: [] }; for (const q of ['What are you thinking?', 'tell me something silly', 'silly thought', 'surprise me']) assert(J.THOUGHTS.includes((await reply(q, ctx)).say), q); assert(J.JOKES.includes((await reply('tell me a joke', ctx)).say));
  for (const q of ['I want to die', 'cheer me up I want to kill myself']) assert.equal((await reply(q, ctx)).topic, 'help');
});
test('the hearts are light, stay sharp and always clear away', async () => {
  const G = await import('./glow.js'); for (const [k, s] of Object.entries(G.SHOW)) { assert(s.n <= G.MOST && s.ms <= 2000, k); for (let i = 0; i < s.n; i++) { const f = G.path(s, i, s.n); assert.equal(f[0].opacity, 0); assert.equal(f.at(-1).opacity, 0); assert.equal(f.at(-1).offset, 1);
    for (const x of f) { assert.deepEqual(Object.keys(x).sort(), ['offset', 'opacity', 'transform'], 'only movement and fading'); assert(!/NaN/.test(x.transform)); const z = +/scale\((.+)\)/.exec(x.transform)[1]; assert(z > 0 && z <= 1, 'never blown up'); } } }
  assert(G.SHOW.heart.n > G.SHOW.play.n && G.SHOW.play.n > G.SHOW.pat.n && G.SHOW.pat.n > G.SHOW.little.n && G.SHOW.heart.big);
});
