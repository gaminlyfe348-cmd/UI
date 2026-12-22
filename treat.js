// Cattings' daily treat: he hides a present in one of three boxes, and every present goes on his shelf.
// It is always found in the end, a missed day costs nothing, and the shelf only ever grows.
// The little things he finds and brings, one a day
export const FINDS = [['leaf', '🍂', 'a crunchy leaf', 'I carried it very carefully. Only one bite.'], ['yarn', '🧶', 'a ball of wool', 'It was rolling away, so it needed me.'], ['feather', '🪶', 'a soft feather', 'I didn’t chase anyone for it. Promise.'], ['shell', '🐚', 'a seaside shell', 'If you listen, it says meow.'], ['button', '🔘', 'a shiny button', 'It fell off something important. Now it’s ours.'], ['star', '⭐', 'a lucky star', 'I jumped for this one.'], ['mushroom', '🍄', 'a spotty mushroom', 'Not for eating. I checked by looking at it.'], ['bell', '🔔', 'a little bell', 'I rang it eleven times on the way here.'], ['sock', '🧦', 'one sock', 'The other one is my secret.'], ['flower', '🌼', 'a sunny flower', 'It smelled like a good day.'], ['stone', '🪨', 'a very good stone', 'It has a nice personality.'], ['key', '🗝️', 'an old key', 'It opens something. Probably a tin of tuna.'], ['box', '📦', 'a tiny box', 'I tried to sit in it. I’ll keep trying.'], ['gem', '💎', 'a sparkly gem', 'I found it by napping on it.'], ['acorn', '🌰', 'a round nut', 'A squirrel and I came to an agreement.'], ['ticket', '🎟️', 'a ticket', 'Admit one cat and one friend.'], ['balloon', '🎈', 'a balloon', 'I’m holding it with very soft paws.'], ['cookie', '🍪', 'half a biscuit', 'It was a whole one when I set off.'], ['clover', '🍀', 'a lucky clover', 'Four leaves! I counted on my paws.'], ['snow', '❄️', 'a snowflake', 'Quick, look before it melts!'], ['teddy', '🧸', 'a small bear', 'He’s quiet, but he’s a great listener.'], ['moon', '🌙', 'a bit of moon', 'They won’t miss it.'], ['kite', '🪁', 'a kite', 'It pulled me along for a whole street.'], ['crown', '👑', 'a crown', 'I wore it all the way here. Now it’s your turn.']].map(([id, art, name, line]) => ({ id, art, name, line }));
const key = k => typeof k === 'string' && /^\d{4}-\d\d-\d\d$/.test(k) ? k : '';
export function cleanFinds(f, today) {
  const got = {}; for (const { id } of FINDS) { const n = f?.got?.[id]; if (Number.isFinite(n) && n >= 1) got[id] = Math.min(999, Math.floor(n)); }
  const met = key(f?.met); return { met: met && met <= today ? met : today, day: key(f?.day), got };
}
export const waiting = (f, today) => f.day !== today;
// Something new while there is any left, then a second helping of something he has brought before. Only one a day.
export function openPresent(f, today, rnd = Math.random) {
  if (!waiting(f, today)) return { finds: f, find: null };
  const left = FINDS.filter(x => !f.got[x.id]), from = left.length ? left : FINDS, find = from[Math.floor(rnd() * from.length)];
  return { finds: { ...f, day: today, got: { ...f.got, [find.id]: (f.got[find.id] || 0) + 1 } }, find, isNew: left.length > 0 };
}
// A restored backup only ever adds to the shelf, and keeps the earlier first day.
export function mergeFinds(mine, theirs, today) {
  const a = cleanFinds(mine, today), b = cleanFinds(theirs, today), got = { ...a.got }; for (const id in b.got) got[id] = Math.max(got[id] || 0, b.got[id]);
  return { met: a.met < b.met ? a.met : b.met, day: a.day > b.day ? a.day : b.day, got };
}
export const daysTogether = (met, today) => Math.max(1, Math.round((Date.parse(today) - Date.parse(met)) / 864e5) + 1);

// The little game: which box is it in, and which have been tried. A new one starts each day.
export const hide = (day, rnd = Math.random) => ({ day, at: Math.floor(rnd() * 3), tried: [] });
export const EMPTY = ['Empty! Just some of my fluff.', 'Nope. But isn’t it a lovely box?', 'Not in there. I had a nap in that one.', 'Ooh, close! I’m giggling.', 'Nothing. I’m very good at hiding.', 'Only a crumb. Pretend you didn’t see that.'];
