// Collects BBC News headlines and Met Office warnings into uk.json, because browsers can't read those feeds directly.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : NAMED[e] ?? m);
export function items(xml, host) {
  if (!/<channel>/.test(xml)) throw new Error('Not a feed');
  const get = (b, t) => { const m = b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); if (!m) return ''; const c = m[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/); return (c ? c[1] : decode(m[1])).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); };
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, b]) => ({ title: get(b, 'title'), text: get(b, 'description'), url: get(b, 'link').replace(/\?at_medium.*$/, '').replace(/^http:/, 'https:') }))
    .filter(i => i.title && i.url.startsWith('https://') && (new URL(i.url).hostname === host || new URL(i.url).hostname.endsWith('.' + host)));
}
const feed = async (u, host) => { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${u}: ${r.status}`); return items(await r.text(), host); };
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [news, warnings] = await Promise.all([feed('https://feeds.bbci.co.uk/news/uk/rss.xml', 'bbc.co.uk'), feed('https://www.metoffice.gov.uk/public/data/PWSCache/WarningsRSS/Region/UK', 'metoffice.gov.uk')]);
  if (!news.length) throw new Error('No headlines');
  writeFileSync(process.argv[2] || 'uk.json', JSON.stringify({ at: Date.now(), news: news.slice(0, 8).map(({ title, url }) => ({ text: title, url })), warnings: warnings.slice(0, 6) }));
  console.log(`${news.length} headlines, ${warnings.length} warnings`);
}
