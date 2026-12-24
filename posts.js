// The Posts tab: a tick list for 30 days of 10 Shorts and 1 long video. Ticks stay on the phone.
// The ideas themselves are on the owner's private Claude page. This site is public, so never put them here.
import { realDate } from './clean.js';
export const POSTS_START = '2026-12-23';
export const PLAN = 'https://claude.ai/artifact/UDgzV3wh2e7C6EFCyF7Cqe';
export const KINDS = { L: ['Long video', '10 to 12 min'], H: ['Hidden detail', '15 to 25 s'], T: ['Tip', '15 to 30 s'], F: ['Funny fail', '8 to 15 s'], R: ['Skit', '30 to 45 s'], S: ['Stealth', '25 to 35 s'], C: ['Combat', '20 to 35 s'] };
// The 10 Shorts of each day by type, in the plan's order. A capital marks the 3 to post first. Types only, no ideas.
const TYPES = 'HtfSrhtfsH HtfrtHsSth htfSrHtHsh htfrthsSHC htfSrHtHsh htFrthsSHh HtfSrHthsh htfrtHsSHh HtfSrhtHsh htfrthsSHC htFSrhtHsh htfrtHsSHh htfSrHthSh htfrthsSHH HtfSrhtHsh htfrtHsShH HtfSrhtHsh htFrthsShC htfSrhthSH htfrtHsSHh htFsrhtHSh htfrtHsShC HtfSrHthsh htfrThsSHh htfSrHtHsh htfrthsSHC htFSrhtHsh htfrtHsSHh HtfSrhtHsh htfrtHSFtr'.split(' ');
export const POSTS = TYPES.map((t, d) => [...('L' + t)].map((c, j) => { const kind = c.toUpperCase(); return { id: `d${d + 1}-${j}`, kind, first: j > 0 && c === kind, label: j ? `Short ${j}: ${KINDS[kind][0]}` : 'Long video' }; }));
// The full scripts, one tab a day, are private too. Links only.
export const SCRIPTS = '11cfd36d-4e8a 969a820f-0cf7 34f9e447-aac4 81cec2fb-8b11 c88e723a-115d 5dfc6a77-a4c5 c88a72d2-38d2 6dd81dd3-a9f6 0854795f-fa04 a51dc7c5-6489 5d602043-8818 90b8f2c0-5c37 645a1f77-fb63 32e9b5bf-a334 5cf4d69d-c9fe 236073c1-dd7f aef592df-00dc 6e615f47-0ae5 df3afde8-ab9a 796b53d6-be35 09c49c6b-52f2 88580b4c-7ea2 8afb3803-ec5a 0126f380-2eaa 202e77e7-c981 eb5a604f-3a2b 4f26424e-7b69 be22b1aa-68c8 693aff0a-19c2 ae9e029f-1cfd'.split(' ').map(t => 'https://claude.ai/artifact/Bd6hpYbf6oXckR95k6tq8i#' + t);
export const plainLabel = s => s.replace(/\*/g, '');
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
  return { start: realDate(p?.start) ? p.start : POSTS_START, items };
};
