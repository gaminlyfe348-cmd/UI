// Cattings' hunger. It rises slowly by itself and feeding brings it down. Being hungry never costs hearts, and nothing bad ever happens to him.
export const HOURS = 14; // from full to as hungry as he gets
const MEAL = 40, clamp = v => Math.min(100, Math.max(0, v));
// What is stored: how hungry he was (0 full, 100 hungriest) and when. fed: the last meal, or 0 if none yet
export function cleanHunger(h, now = Date.now()) {
  const time = v => Number.isFinite(v) && v > 0 ? Math.min(v, now) : 0, at = time(h?.at); return at && Number.isFinite(h.level) ? { level: clamp(h.level), at, fed: time(h.fed) } : { level: 50, at: now, fed: 0 };
}
export const hungerNow = (h, now = Date.now()) => clamp(h.level + Math.max(0, now - h.at) / 36e5 * 100 / HOURS);
export const feedHunger = (h, now = Date.now()) => ({ level: clamp(hungerNow(h, now) - MEAL), at: now, fed: now });
export const isFull = level => level < 10;
export const hungerWord = level => isFull(level) ? 'Full' : level < 40 ? 'Content' : level < 65 ? 'Peckish' : level < 90 ? 'Hungry' : 'Very hungry';
export const hungerLine = level => isFull(level) ? 'I’m full, thank you. My tummy is round and happy.' : level < 40 ? 'I’m not hungry right now, but I’d never say no to fish.' : level < 65 ? 'I’m a bit peckish. A little fish would be nice.' : 'I’m hungry. Fish, please!';
export function ago(then, now = Date.now()) {
  if (!then) return 'Not yet'; const m = Math.floor((now - then) / 6e4); if (m < 1) return 'Just now'; if (m < 60) return `${m} minute${m > 1 ? 's' : ''} ago`; const h = Math.floor(m / 60); if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`; const d = Math.floor(h / 24); return `${d} day${d > 1 ? 's' : ''} ago`;
}
