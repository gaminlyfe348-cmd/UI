// Cattings' hearts: he grows closer to you as you feed, pat and play with him and spend time together. Nothing here takes hearts away.
// Each kind of care counts only so many times a day, so a little every day matters more than a lot of tapping at once.
export const CARE = { feed: { points: 3, daily: 3 }, pat: { points: 1, daily: 5 }, play: { points: 3, daily: 3 }, time: { points: 1, daily: 10 } };
const ALL_THREE = 5; // extra on a day when he is fed, patted and played with
export const STEPS = [0, 10, 45, 120, 240, 400]; // points for 0 to 5 hearts
export const NAMES = ['Just met', 'Getting to know you', 'Friends', 'Good friends', 'Best friends', 'Family'];
const whole = (v, top) => Number.isFinite(v) ? Math.min(top, Math.max(0, Math.floor(v))) : 0;
export const cleanHearts = h => ({ points: whole(h?.points, 1e6), day: /^\d{4}-\d\d-\d\d$/.test(h?.day) ? h.day : '', done: Object.fromEntries(Object.keys(CARE).map(k => [k, whole(h?.done?.[k], CARE[k].daily)])) });
// A restored backup never lowers the hearts already on the phone.
export const mergeHearts = (mine, theirs) => { const a = cleanHearts(mine), b = cleanHearts(theirs); return b.points > a.points ? b : a; };

export function level(points) {
  let full = 0; while (full < 5 && points >= STEPS[full + 1]) full++;
  const from = STEPS[full], to = STEPS[full + 1]; return { full, part: full === 5 ? 0 : (points - from) / (to - from), name: NAMES[full], left: full === 5 ? 0 : to - points };
}
// One feed, pat, game or minute together. Returns the new hearts, whether it counted, and whether it filled a heart.
export function care(hearts, kind, day) {
  const h = cleanHearts(hearts); if (h.day !== day) { h.day = day; for (const k in h.done) h.done[k] = 0; }
  if (!CARE[kind] || h.done[kind] >= CARE[kind].daily) return { hearts: h, counted: false, grew: false };
  const cares = () => h.done.feed && h.done.pat && h.done.play, had = cares(), before = level(h.points).full; h.done[kind]++;
  h.points += CARE[kind].points + (!had && cares() ? ALL_THREE : 0);
  return { hearts: h, counted: true, grew: level(h.points).full > before };
}
export function heartLine(points) {
  const l = level(points); if (l.full === 5) return 'All five hearts are full. You’re family.';
  return `${l.full ? `You have ${l.full} of 5 hearts with me: ${l.name.toLowerCase()}.` : 'We’ve just met, so no hearts yet.'} ${l.part >= .7 ? 'The next one is nearly full.' : 'Feed me, pat me, play with me or just keep me company to fill the next one.'}`;
}
