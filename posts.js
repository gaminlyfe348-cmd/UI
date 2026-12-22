// The 30-day GTA 6 posting plan: 10 Shorts and 1 long video a day. Ticks and edits stay on the phone, never here.
export const POSTS_START = '2026-12-23';
// Channel ideas. "Label with *key* word|what to record". Day d takes the next items in order.
const H=`*Hidden detail* 1|See the private plan
*Hidden detail* 2|See the private plan
*Hidden detail* 3|See the private plan
*Hidden detail* 4|See the private plan
*Hidden detail* 5|See the private plan
*Hidden detail* 6|See the private plan
*Hidden detail* 7|See the private plan
*Hidden detail* 8|See the private plan
*Hidden detail* 9|See the private plan
*Hidden detail* 10|See the private plan
*Hidden detail* 11|See the private plan
*Hidden detail* 12|See the private plan
*Hidden detail* 13|See the private plan
*Hidden detail* 14|See the private plan
*Hidden detail* 15|See the private plan
*Hidden detail* 16|See the private plan
*Hidden detail* 17|See the private plan
*Hidden detail* 18|See the private plan
*Hidden detail* 19|See the private plan
*Hidden detail* 20|See the private plan
*Hidden detail* 21|See the private plan
*Hidden detail* 22|See the private plan
*Hidden detail* 23|See the private plan
*Hidden detail* 24|See the private plan
*Hidden detail* 25|See the private plan
*Hidden detail* 26|See the private plan
*Hidden detail* 27|See the private plan
*Hidden detail* 28|See the private plan
*Hidden detail* 29|See the private plan
*Hidden detail* 30|See the private plan
*Hidden detail* 31|See the private plan
*Hidden detail* 32|See the private plan
*Hidden detail* 33|See the private plan
*Hidden detail* 34|See the private plan
*Hidden detail* 35|See the private plan
*Hidden detail* 36|See the private plan
*Hidden detail* 37|See the private plan
*Hidden detail* 38|See the private plan
*Hidden detail* 39|See the private plan
*Hidden detail* 40|See the private plan
*Hidden detail* 41|See the private plan
*Hidden detail* 42|See the private plan
*Hidden detail* 43|See the private plan
*Hidden detail* 44|See the private plan
*Hidden detail* 45|See the private plan
*Hidden detail* 46|See the private plan
*Hidden detail* 47|See the private plan
*Hidden detail* 48|See the private plan
*Hidden detail* 49|See the private plan
*Hidden detail* 50|See the private plan
*Hidden detail* 51|See the private plan
*Hidden detail* 52|See the private plan
*Hidden detail* 53|See the private plan
*Hidden detail* 54|See the private plan
*Hidden detail* 55|See the private plan
*Hidden detail* 56|See the private plan
*Hidden detail* 57|See the private plan
*Hidden detail* 58|See the private plan
*Hidden detail* 59|See the private plan
*Hidden detail* 60|See the private plan
*Hidden detail* 61|See the private plan
*Hidden detail* 62|See the private plan
*Hidden detail* 63|See the private plan
*Hidden detail* 64|See the private plan
*Hidden detail* 65|See the private plan
*Hidden detail* 66|See the private plan
*Hidden detail* 67|See the private plan
*Hidden detail* 68|See the private plan
*Hidden detail* 69|See the private plan
*Hidden detail* 70|See the private plan
*Hidden detail* 71|See the private plan
*Hidden detail* 72|See the private plan
*Hidden detail* 73|See the private plan
*Hidden detail* 74|See the private plan
*Hidden detail* 75|See the private plan`.split('\n');
const T=`*Tip* 1|See the private plan
*Tip* 2|See the private plan
*Tip* 3|See the private plan
*Tip* 4|See the private plan
*Tip* 5|See the private plan
*Tip* 6|See the private plan
*Tip* 7|See the private plan
*Tip* 8|See the private plan
*Tip* 9|See the private plan
*Tip* 10|See the private plan
*Tip* 11|See the private plan
*Tip* 12|See the private plan
*Tip* 13|See the private plan
*Tip* 14|See the private plan
*Tip* 15|See the private plan
*Tip* 16|See the private plan
*Tip* 17|See the private plan
*Tip* 18|See the private plan
*Tip* 19|See the private plan
*Tip* 20|See the private plan
*Tip* 21|See the private plan
*Tip* 22|See the private plan
*Tip* 23|See the private plan
*Tip* 24|See the private plan
*Tip* 25|See the private plan
*Tip* 26|See the private plan
*Tip* 27|See the private plan
*Tip* 28|See the private plan
*Tip* 29|See the private plan
*Tip* 30|See the private plan
*Tip* 31|See the private plan
*Tip* 32|See the private plan
*Tip* 33|See the private plan
*Tip* 34|See the private plan
*Tip* 35|See the private plan
*Tip* 36|See the private plan
*Tip* 37|See the private plan
*Tip* 38|See the private plan
*Tip* 39|See the private plan
*Tip* 40|See the private plan
*Tip* 41|See the private plan
*Tip* 42|See the private plan
*Tip* 43|See the private plan
*Tip* 44|See the private plan
*Tip* 45|See the private plan
*Tip* 46|See the private plan
*Tip* 47|See the private plan
*Tip* 48|See the private plan
*Tip* 49|See the private plan
*Tip* 50|See the private plan
*Tip* 51|See the private plan
*Tip* 52|See the private plan
*Tip* 53|See the private plan
*Tip* 54|See the private plan
*Tip* 55|See the private plan
*Tip* 56|See the private plan
*Tip* 57|See the private plan
*Tip* 58|See the private plan
*Tip* 59|See the private plan
*Tip* 60|See the private plan
*Tip* 61|See the private plan
*Tip* 62|See the private plan
*Tip* 63|See the private plan
*Tip* 64|See the private plan
*Tip* 65|See the private plan
*Tip* 66|See the private plan
*Tip* 67|See the private plan
*Tip* 68|See the private plan
*Tip* 69|See the private plan
*Tip* 70|See the private plan
*Tip* 71|See the private plan
*Tip* 72|See the private plan
*Tip* 73|See the private plan
*Tip* 74|See the private plan
*Tip* 75|See the private plan`.split('\n');
const F=`*Funny fail* 1|See the private plan
*Funny fail* 2|See the private plan
*Funny fail* 3|See the private plan
*Funny fail* 4|See the private plan
*Funny fail* 5|See the private plan
*Funny fail* 6|See the private plan
*Funny fail* 7|See the private plan
*Funny fail* 8|See the private plan
*Funny fail* 9|See the private plan
*Funny fail* 10|See the private plan
*Funny fail* 11|See the private plan
*Funny fail* 12|See the private plan
*Funny fail* 13|See the private plan
*Funny fail* 14|See the private plan
*Funny fail* 15|See the private plan
*Funny fail* 16|See the private plan
*Funny fail* 17|See the private plan
*Funny fail* 18|See the private plan
*Funny fail* 19|See the private plan
*Funny fail* 20|See the private plan
*Funny fail* 21|See the private plan
*Funny fail* 22|See the private plan
*Funny fail* 23|See the private plan
*Funny fail* 24|See the private plan
*Funny fail* 25|See the private plan
*Funny fail* 26|See the private plan
*Funny fail* 27|See the private plan
*Funny fail* 28|See the private plan
*Funny fail* 29|See the private plan
*Funny fail* 30|See the private plan
*Funny fail* 31|See the private plan
*Funny fail* 32|See the private plan
*Funny fail* 33|See the private plan
*Funny fail* 34|See the private plan
*Funny fail* 35|See the private plan
*Funny fail* 36|See the private plan
*Funny fail* 37|See the private plan
*Funny fail* 38|See the private plan
*Funny fail* 39|See the private plan
*Funny fail* 40|See the private plan
*Funny fail* 41|See the private plan
*Funny fail* 42|See the private plan
*Funny fail* 43|See the private plan
*Funny fail* 44|See the private plan
*Funny fail* 45|See the private plan
*Funny fail* 46|See the private plan
*Funny fail* 47|See the private plan
*Funny fail* 48|See the private plan
*Funny fail* 49|See the private plan
*Funny fail* 50|See the private plan
*Funny fail* 51|See the private plan
*Funny fail* 52|See the private plan
*Funny fail* 53|See the private plan
*Funny fail* 54|See the private plan
*Funny fail* 55|See the private plan
*Funny fail* 56|See the private plan
*Funny fail* 57|See the private plan
*Funny fail* 58|See the private plan
*Funny fail* 59|See the private plan
*Funny fail* 60|See the private plan`.split('\n');
const R=`*Skit* 1|See the private plan
*Skit* 2|See the private plan
*Skit* 3|See the private plan
*Skit* 4|See the private plan
*Skit* 5|See the private plan
*Skit* 6|See the private plan
*Skit* 7|See the private plan
*Skit* 8|See the private plan
*Skit* 9|See the private plan
*Skit* 10|See the private plan
*Skit* 11|See the private plan
*Skit* 12|See the private plan
*Skit* 13|See the private plan
*Skit* 14|See the private plan
*Skit* 15|See the private plan
*Skit* 16|See the private plan
*Skit* 17|See the private plan
*Skit* 18|See the private plan
*Skit* 19|See the private plan
*Skit* 20|See the private plan
*Skit* 21|See the private plan
*Skit* 22|See the private plan
*Skit* 23|See the private plan
*Skit* 24|See the private plan
*Skit* 25|See the private plan
*Skit* 26|See the private plan
*Skit* 27|See the private plan
*Skit* 28|See the private plan
*Skit* 29|See the private plan
*Skit* 30|See the private plan
*Skit* 31|See the private plan
*Skit* 32|See the private plan
*Skit* 33|See the private plan
*Skit* 34|See the private plan
*Skit* 35|See the private plan
*Skit* 36|See the private plan
*Skit* 37|See the private plan
*Skit* 38|See the private plan
*Skit* 39|See the private plan
*Skit* 40|See the private plan
*Skit* 41|See the private plan
*Skit* 42|See the private plan
*Skit* 43|See the private plan
*Skit* 44|See the private plan
*Skit* 45|See the private plan`.split('\n');
// Stealth: odd days have two clips cut from that day's long video, even days one stand-alone clip.
const S=`*Stealth* 1|CUT: See the private plan
*Stealth* 2|CUT: See the private plan
*Stealth* 3|See the private plan
*Stealth* 4|CUT: See the private plan
*Stealth* 5|CUT: See the private plan
*Stealth* 6|See the private plan
*Stealth* 7|CUT: See the private plan
*Stealth* 8|CUT: See the private plan
*Stealth* 9|See the private plan
*Stealth* 10|CUT: See the private plan
*Stealth* 11|CUT: See the private plan
*Stealth* 12|See the private plan
*Stealth* 13|CUT: See the private plan
*Stealth* 14|CUT: See the private plan
*Stealth* 15|See the private plan
*Stealth* 16|CUT: See the private plan
*Stealth* 17|CUT: See the private plan
*Stealth* 18|See the private plan
*Stealth* 19|CUT: See the private plan
*Stealth* 20|CUT: See the private plan
*Stealth* 21|See the private plan
*Stealth* 22|CUT: See the private plan
*Stealth* 23|CUT: See the private plan
*Stealth* 24|See the private plan
*Stealth* 25|CUT: See the private plan
*Stealth* 26|CUT: See the private plan
*Stealth* 27|See the private plan
*Stealth* 28|CUT: See the private plan
*Stealth* 29|CUT: See the private plan
*Stealth* 30|See the private plan
*Stealth* 31|CUT: See the private plan
*Stealth* 32|CUT: See the private plan
*Stealth* 33|See the private plan
*Stealth* 34|CUT: See the private plan
*Stealth* 35|CUT: See the private plan
*Stealth* 36|See the private plan
*Stealth* 37|CUT: See the private plan
*Stealth* 38|CUT: See the private plan
*Stealth* 39|See the private plan
*Stealth* 40|CUT: See the private plan
*Stealth* 41|CUT: See the private plan
*Stealth* 42|See the private plan
*Stealth* 43|CUT: See the private plan
*Stealth* 44|CUT: See the private plan
*Stealth* 45|See the private plan`.split('\n');
const L=`Long video 1|See the private plan
Long video 2|See the private plan
Long video 3|See the private plan
Long video 4|See the private plan
Long video 5|See the private plan
Long video 6|See the private plan
Long video 7|See the private plan
Long video 8|See the private plan
Long video 9|See the private plan
Long video 10|See the private plan
Long video 11|See the private plan
Long video 12|See the private plan
Long video 13|See the private plan
Long video 14|See the private plan
Long video 15|See the private plan
Long video 16|See the private plan
Long video 17|See the private plan
Long video 18|See the private plan
Long video 19|See the private plan
Long video 20|See the private plan
Long video 21|See the private plan
Long video 22|See the private plan
Long video 23|See the private plan
Long video 24|See the private plan
Long video 25|See the private plan
Long video 26|See the private plan
Long video 27|See the private plan
Long video 28|See the private plan
Long video 29|See the private plan
Long video 30|See the private plan`.split('\n');
export const KINDS = { L: ['Long video', '', '10 to 12 min', 'Gameplay'], H: ['Hidden detail', 'Secrets', '15 to 25 s', 'Secrets'], T: ['Tip', 'Tip', '20 to 35 s', 'Tips'], F: ['Funny fail', 'Fail', '8 to 15 s', 'Funny'], R: ['Skit', 'RP', '30 to 45 s', 'RP'], S: ['Stealth', 'Stealth', '25 to 40 s', 'Stealth'] };
const pools = { H, T, F, R, S }, next = { H: 0, T: 0, F: 0, R: 0, S: 0 };
const cap = s => s[0].toUpperCase() + s.slice(1);
export const POSTS = L.map((line, d) => {
  const cut = line.lastIndexOf('|');
  return [{ id: `d${d + 1}-0`, kind: 'L', label: line.slice(0, cut), film: line.slice(cut + 1) }, ...[...(d % 2 ? 'HTFRTHSFTR' : 'HTFSRHTFSH')].map((kind, j) => {
    const [label, film] = pools[kind][next[kind]++].split('|'), fromLong = film.startsWith('CUT: ');
    return { id: `d${d + 1}-${j + 1}`, kind, label, film: cap(fromLong ? film.slice(5) : film), fromLong };
  })];
});
// The full scripts are on the owner's private Claude page, one tab a day. Links only: this site is public.
export const SCRIPTS = '11cfd36d-4e8a 969a820f-0cf7 34f9e447-aac4 81cec2fb-8b11 c88e723a-115d 5dfc6a77-a4c5 c88a72d2-38d2 6dd81dd3-a9f6 0854795f-fa04 a51dc7c5-6489 5d602043-8818 90b8f2c0-5c37 645a1f77-fb63 32e9b5bf-a334 5cf4d69d-c9fe 236073c1-dd7f aef592df-00dc 6e615f47-0ae5 df3afde8-ab9a 796b53d6-be35 09c49c6b-52f2 88580b4c-7ea2 8afb3803-ec5a 0126f380-2eaa 202e77e7-c981 eb5a604f-3a2b 4f26424e-7b69 be22b1aa-68c8 693aff0a-19c2 ae9e029f-1cfd'.split(' ').map(t => 'https://claude.ai/artifact/Bd6hpYbf6oXckR95k6tq8i#' + t);
export const plainLabel = s => s.replace(/\*/g, '');
export const postTitle = p => p.kind === 'L' ? p.label : `${plainLabel(p.label)} | GTA 6 ${KINDS[p.kind][1]}`;
export const postCopy = p => `${postTitle(p)}\n#GTA6 ${p.kind === 'L' ? '' : '#Shorts '}#GTA6${KINDS[p.kind][3]}`;
// Which day of the plan a date falls on, 0 to 29, or -1 outside it.
export const planDay = (start, key) => { const at = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); }, n = (at(key) - at(start)) / 864e5; return n >= 0 && n < POSTS.length ? n : -1; };
// Keeps only well-formed entries from a saved copy or a restored backup.
export const cleanPosts = p => {
  const ids = new Set(POSTS.flat().map(x => x.id)), items = {};
  for (const [id, v] of Object.entries(p?.items || {})) if (ids.has(id) && v && typeof v === 'object') {
    const o = {}; if (v.done === true) o.done = true;
    if (typeof v.label === 'string' && v.label.trim()) o.label = v.label.slice(0, 100);
    if (typeof v.film === 'string') o.film = v.film.slice(0, 600);
    if (Object.keys(o).length) items[id] = o;
  }
  return { start: /^\d{4}-\d\d-\d\d$/.test(p?.start) ? p.start : POSTS_START, items };
};
export const POST_RULES = ['No guns, hits or takedowns in the first 7 seconds.', 'Shorts: one label on the bottom bar, real-time footage, no captions. Long videos stay 16:9.', 'Licensed music off. A claimed Short over one minute is blocked.', 'No exploits, story spoilers, stand-alone cutscenes, or jokes about hurting animals or women.', 'Skip a slot rather than post filler. Repetitive uploads can cost the channel its monetisation.', 'Record the long video first. On odd days, two stealth Shorts are cut from it.', 'Places and controls come from fan guides, so test them before filming.'];
