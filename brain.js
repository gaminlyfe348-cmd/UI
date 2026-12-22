// What Cattings says. Answers come from the app's own data, the built-in dictionary (dict/), or Wikipedia.
// It is a set of rules, not an AI model: anything it can't answer is offered to Claude.
const pick = (a, r) => a[Math.floor(r() * a.length)];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const cap = s => s[0].toUpperCase() + s.slice(1), an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const end = s => /[.!?…]$/.test(s) ? s : s + '.';

export function sum(text) { // small, safe calculator: numbers and + - * / ( ) only
  const s = text.toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/plus/g, '+').replace(/minus/g, '-').replace(/times|multiplied by|(?<=\d\s*)x(?=\s*\d)|×/g, '*').replace(/divided by|over|÷/g, '/');
  const m = s.match(/[\d.(][\d\s.+\-*/()]*[\d)]/); if (!m || !/\d\s*[-+*/]\s*[\d(]/.test(m[0]) || /[a-z]/.test(s.replace(/what(?:'?s| is)?|calculate|work out|how much is|equals?|is|the|sum|of/g, ''))) return null;
  const t = m[0].match(/\d+\.?\d*|\.\d+|[-+*/()]/g); let i = 0;
  const atom = () => { if (t[i] === '-') { i++; return -atom(); } if (t[i] === '(') { i++; const v = add(); if (t[i++] !== ')') throw 0; return v; } const v = Number(t[i++]); if (Number.isNaN(v)) throw 0; return v; };
  const mul = () => { let v = atom(); while (t[i] === '*' || t[i] === '/') v = t[i++] === '*' ? v * atom() : v / atom(); return v; };
  const add = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; };
  try { const v = add(); return i === t.length && Number.isFinite(v) ? +v.toFixed(6) : null; } catch { return null; }
}

const num = v => (Math.abs(v) < .01 && v ? v.toPrecision(3) : v.toLocaleString('en-GB', { maximumFractionDigits: Math.abs(v) < 1e6 ? 2 : 0 }));
// Sums said in words: percentages, parts, squares and roots
export function wordSum(text) {
  const s = text.toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/^(?:what(?:'?s| is)|how much is|calculate|work out) (?:the )?/, '').replace(/[?.!\s]+$/, ''), N = '(£?)(\\d+(?:\\.\\d+)?)', t = re => s.match(new RegExp('^' + re + '$')); let m;
  if (m = t(`(\\d+(?:\\.\\d+)?) ?(?:%|percent|per cent) of ${N}`)) return { v: m[1] * m[3] / 100, unit: m[2] };
  if (m = t(`(?:a )?(half|third|quarter|tenth) of ${N}`)) return { v: m[3] / { half: 2, third: 3, quarter: 4, tenth: 10 }[m[1]], unit: m[2] };
  if (m = t(`square root of ${N}`)) return { v: Math.sqrt(m[2]), unit: '' };
  if (m = t(`${N} (squared|cubed)`)) return { v: m[2] ** (m[3] === 'cubed' ? 3 : 2), unit: '' };
  if (m = t(`${N} ?(?:\\^|to the power of) ?(\\d+)`)) { const v = m[2] ** m[3]; return Number.isFinite(v) ? { v, unit: '' } : null; }
  return null;
}
// Each unit: its kind, how many of the base unit it is, and its name
const UNITS = [[/^(km|kms|kilomet(re|er)s?)$/, 'length', 1000, 'kilometres'], [/^(mi|miles?)$/, 'length', 1609.344, 'miles'], [/^(m|met(re|er)s?)$/, 'length', 1, 'metres'], [/^(cm|cms|centimet(re|er)s?)$/, 'length', .01, 'centimetres'], [/^(mm|millimet(re|er)s?)$/, 'length', .001, 'millimetres'], [/^(ft|foot|feet)$/, 'length', .3048, 'feet'], [/^(inch|inches)$/, 'length', .0254, 'inches'], [/^(yards?|yds?)$/, 'length', .9144, 'yards'],
  [/^(kg|kgs|kilos?|kilograms?)$/, 'weight', 1, 'kilograms'], [/^(g|grams?)$/, 'weight', .001, 'grams'], [/^(lbs?|pounds?)$/, 'weight', .45359237, 'pounds'], [/^(oz|ounces?)$/, 'weight', .028349523, 'ounces'], [/^(st|stones?)$/, 'weight', 6.35029318, 'stone'],
  [/^(l|lit(re|er)s?)$/, 'volume', 1, 'litres'], [/^(ml|millilit(re|er)s?)$/, 'volume', .001, 'millilitres'], [/^(pints?)$/, 'volume', .56826125, 'UK pints'], [/^(gallons?)$/, 'volume', 4.54609, 'UK gallons'], [/^(c|celsius|centigrade)$/, 'heat', 'c', '°C'], [/^(f|fahrenheit)$/, 'heat', 'f', '°F']];
export function convert(text) {
  const s = text.toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/°|\bdegrees? /g, ' ').replace(/(\d)([a-z])/g, '$1 $2').replace(/\s+/g, ' ').replace(/[?.!\s]+$/, ''), n = '(-?\\d+(?:\\.\\d+)?)'; let v, a, b;
  let m = s.match(new RegExp(`^(?:convert |what(?:'?s| is) |how much is )?${n} ([a-z]+) (?:in|to|into) ([a-z]+)$`)); if (m) [, v, a, b] = m; else if (m = s.match(new RegExp(`^how many ([a-z]+) (?:are |is )?(?:there )?in ${n} ([a-z]+)$`))) [, b, v, a] = m; else return null;
  const A = UNITS.find(u => u[0].test(a)), B = UNITS.find(u => u[0].test(b)); if (!A || !B || A[1] !== B[1]) return null; v = +v;
  const out = A[1] !== 'heat' ? v * A[2] / B[2] : A[2] === B[2] ? v : A[2] === 'c' ? v * 9 / 5 + 32 : (v - 32) * 5 / 9, say = (x, u) => A[1] === 'heat' ? num(+x.toFixed(1)) + u[3] : `${num(x)} ${u[3]}`;
  return `${say(v, A)} is ${A[1] === 'heat' ? '' : 'about '}${say(out, B)}.`;
}
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], DAYS = { 'christmas eve': [24, 11], 'christmas day': [25, 11], christmas: [25, 11], 'boxing day': [26, 11], "new year's eve": [31, 11], "new year's day": [1, 0], 'new year': [1, 0], halloween: [31, 9], 'bonfire night': [5, 10], "valentine's day": [14, 1] };
export function daysUntil(s, now) {
  const m = s.match(/^(?:how (?:many days|long)(?: is it| are there)?|days) (?:until|till|til|to) (?:the )?(.+)$/); if (!m) return null;
  const d = m[1].match(/^(\d{1,2})(?:st|nd|rd|th)? (?:of )?([a-z]+)$/) || m[1].match(/^([a-z]+) (\d{1,2})(?:st|nd|rd|th)?$/)?.map((x, i, a) => a[[0, 2, 1][i]]), at = DAYS[m[1]] || (d && MONTHS.includes(d[2]) ? [+d[1], MONTHS.indexOf(d[2])] : null); if (!at) return null;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); let y = now.getFullYear(), t = Date.UTC(y, at[1], at[0]); if (t < today) t = Date.UTC(++y, at[1], at[0]); if (new Date(t).getUTCDate() !== at[0]) return null;
  const n = Math.round((t - today) / 864e5), name = DAYS[m[1]] ? m[1].replace(/\b[a-z]/g, c => c.toUpperCase()).replace("'S", '’s') : `${at[0]} ${cap(MONTHS[at[1]])}`; return n ? `${n} day${n > 1 ? 's' : ''} until ${name}.` : `It’s ${name} today.`;
}
// Mends slips in the words he listens for. A real word is left alone, so only true slips change.
const KEYS = ['weather', 'forecast', 'tomorrow', 'today', 'tasks', 'headlines', 'temperature', 'umbrella', 'schedule', 'planned', 'synonym', 'sentence', 'christmas'];
const slip = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); };
async function mend(s, ctx) { const out = []; for (const w of s.split(' ')) { const k = w.length > 4 && !KEYS.includes(w) && (w === 'wether' ? 'weather' : /^tom+or+ow$/.test(w) ? 'tomorrow' : KEYS.find(x => slip(w, x))); out.push(k && (w === 'wether' || !await look(w, ctx)) ? k : w); } return out.join(' '); }

// Tries a word, then its likely base forms (cats, running, happier)
export const forms = w => [...new Set([w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ied$/, 'y'), w.replace(/ed$/, ''), w.replace(/ed$/, 'e'), w.replace(/(.)\1(?:ed|ing|er|est)$/, '$1'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/ier$|iest$/, 'y'), w.replace(/er$|est$/, ''), w.replace(/ly$/, '')])].filter(x => x.length > 1 || x === w);
export const shard = w => w.length > 1 && /[a-z]/.test(w[1]) ? w.slice(0, 2) : w[0] + '_';
async function look(word, ctx) { for (const f of forms(word)) { const d = await ctx.dict(shard(f)); if (d && Object.hasOwn(d, f)) return { word: f, senses: d[f] }; } return null; }
function define({ word, senses }, r) {
  const [pos, def, ex, syn] = senses[0], other = senses.find(s => s[0] !== pos);
  let s = pick([`${cap(word)} is ${an(pos)}. It means ${def}`, `As ${an(pos)}, “${word}” means ${def}`, `“${cap(word)}” is ${an(pos)} meaning ${def}`], r) + '.';
  if (ex) s += ` For example: “${cap(end(ex))}”`; if (syn.length) s += ` Similar words are ${list(syn)}.`; else if (other) s += ` It can also be ${an(other[0])}, meaning ${other[1]}.`; return s;
}

const JOKES = ['Why did the cat sit on the computer? To keep an eye on the mouse.', 'What do you call a pile of kittens? A meow-ntain.', 'What’s a cat’s favourite colour? Purr-ple.', 'Why don’t cats play poker in the jungle? Too many cheetahs.', 'What do cats read in the morning? The mewspaper.', 'How do cats end a fight? They hiss and make up.'];

// ctx: { now, day, tomorrow, weather, news, fact, quote, dict(shard), wiki(question), rnd, last }. last is his answer before this one, for "another one" and "what about tomorrow".
// The answer: { say, move, topic, ask (offer to Claude), link, linkText }. The move "quiet" means show the words and say nothing.
export async function reply(raw, ctx) {
  const plain = raw.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[?!.\s]+$/, ''), last = ctx.last;
  if (last?.q && /^(another( one)?|one more|again|(tell me )?another (joke|fact|quote)|next one)$/.test(plain)) { const a = /joke|fact|quote/.exec(plain)?.[0], q = a ? `tell me a ${a}`.replace('a fact', 'a fun fact') : last.q; for (let i = 0; ; i++) { const r = await answer(q, ctx); if (r.say !== last.say || i > 5) return { ...r, q }; } }
  if (/^((and|what about|how about) )?(tomorrow|today)$/.test(plain) && /^(weather|tasks)$/.test(last?.topic)) { const q = `${last.topic === 'weather' ? 'weather' : 'my tasks'} ${/today|tomorrow/.exec(plain)[0]}`; return { ...await answer(q, ctx), q }; }
  if (/^(more|tell me more|go on|what else)$/.test(plain) && last?.link && last.ask) return { say: 'There’s more on Wikipedia, or Claude can explain it properly.', move: 'think', link: last.link, ask: 'Tell me more about this: ' + last.ask, q: last.q };
  const first = await answer(raw, ctx); if (first.topic || !first.ask) return { ...first, q: raw };
  const mended = await mend(plain, ctx); return mended === plain ? { ...first, q: raw } : { ...await answer(mended, ctx), q: mended };
}
async function answer(raw, ctx) {
  const r = ctx.rnd || Math.random, q = raw.trim().replace(/[’‘]/g, "'").replace(/^(?:hey |hi |ok |okay )?cattings[,!. ]+(?=\S)/i, ''), s = q.toLowerCase().replace(/[?!.]+$/, '').trim().replace(/\b(im|whats|hows|whos|wheres|dont|cant)\b/g, w => w.slice(0, -1) + "'" + w.slice(-1)), has = re => re.test(s), w = ctx.weather;
  const say = (text, move, extra) => ({ say: text, move, ...extra });
  // Someone in trouble comes before anything else. The words are shown, not read aloud, in case others are near
  if (has(/\b(kill(ing)? myself|end(ing)? (it all|my life)|suicid\w*|(want|wanna|going) (to )?die|don't want to (live|be alive|be here|exist)|(hurt|harm|cut)(ting|ing)? myself|self[- ]?harm(ing)?|better off dead)\b/)) return say('I’m really sorry it feels this bad. Please talk to a person right now. In the UK you can call Samaritans free, day or night, on 116 123. If you’re in danger, call 999.', 'quiet', { topic: 'help', link: 'tel:116123', linkText: 'Call Samaritans' });
  if (has(/\b(call|need|get) (me )?(an |the )?(ambulance|police|fire brigade)\b|\b(it's|this is|having) (an emergency|a heart attack|a stroke)\b|can't breathe/)) return say('Call 999 now. I can’t make the call for you. If it’s not life-threatening, call NHS 111.', 'quiet', { topic: 'help', link: 'tel:999', linkText: 'Call 999' });
  if (has(/^(stop|stop talking|(please )?be quiet|quiet|shush|shh+|hush)( please)?$/)) return say('Okay. Not another meow.', 'quiet');
  if (has(/^(hi|hello|hey|hiya|good (morning|afternoon|evening)|meow|miaow|cattings)\b/) && s.split(' ').length < 5) return say(pick(['Meow! Hello. It’s lovely to see you.', 'Hello! I was hoping you’d visit.', 'Hi there. I’m wide awake and ready to help.'], r), 'rub');
  if (has(/\bhow are you|how('s| is) it going|are you (ok|okay|alright|well)\b/)) return say(pick(['I’m very well, thank you. I found a warm spot on your screen.', 'Purrfectly fine, thanks. How is your day going?', 'A little sleepy, but happy to be here with you.'], r));
  if (has(/(what('s| is) your name|who are you|what are you)\b/)) return say('I’m Cattings, your tabby cat in the black shades. I look after your tasks, and I know the weather, the news and 75,000 English words.', 'wave');
  if (has(/are you (an? )?(ai|real|robot|claude|human|alive)|who made you/)) return say('I’m a cat made of code. I answer from rules, a dictionary and Wikipedia, so I don’t really think. Claude built me, and I can pass harder questions to Claude.');
  if (has(/what can you do|^help$|how do (i|you) use/)) return say('Ask me about your tasks, the weather, the news, a word’s meaning, a sum, or a person, place or thing. You can also say “remind me to call Mum at 5”, or tell me to dance.');
  if (has(/\b(thanks|thank you|cheers|good (cat|boy|girl|kitty)|well done)\b/)) return say(pick(['You’re welcome. Purr.', 'Any time. That made my tail swish.', 'Happy to help.'], r), 'cheer');
  if (has(/^(bye|goodbye|good ?night|see you)\b/)) return say(pick(['Goodbye for now. I’ll be right here.', 'Sleep well. I’ll keep your screen warm.'], r), 'sleep');
  if (has(/\bi love you|you('re| are) (cute|lovely|great|the best|adorable)/)) return say('I’m very fond of you too. Purr.', 'cheer');
  if (has(/\bi('m| am| feel)( feeling)?( so| very| really| a bit| quite)? (sad|down|lonely|upset|stressed|anxious|worried|tired|exhausted|bored|overwhelmed)\b/)) return has(/bored/) ? say('Then let’s fix that. Ask me for a joke or a fact, or tell me to dance.', 'jump') : has(/tired|exhausted/) ? say('Rest is important. If you can, take a proper break, and leave the smaller tasks for tomorrow.', 'sleep') : say('I’m sorry you’re feeling that way. I’ll sit with you. If it doesn’t lift, talking to someone you trust can really help.');
  if (has(/^i('m| am| feel) (so |very |really )?(happy|great|good|excited)$/)) return say('That makes me purr. What happened?', 'cheer');
  if (has(/are you hungry|do you (like|eat|want) (fish|food|tuna|treats|chicken)|favou?rite food/)) return say(pick(['Always. Tuna first, questions later.', 'I live in a phone, so I can only dream of tuna.'], r));
  if (ctx.hearts && has(/^(how many|show me|show|what are) (my |your |our |the )?hearts( (do|have) (i|we|you) (have|got)( with you)?)?$|^do you (love|like) me$|^are we friends$/)) return say(ctx.hearts, 'cheer');
  if (has(/where are you going/)) return say('Just stretching my legs. I like to see the whole screen.');
  if (has(/^(flip|toss) a coin$|heads or tails/)) return say(r() < .5 ? 'It’s heads.' : 'It’s tails.', 'jump');
  if (has(/^roll (a|the) (dice|die)$/)) return say(`You rolled a ${1 + Math.floor(r() * 6)}.`, 'jump');
  const range = s.match(/(?:pick|choose|random) (?:a )?(?:random )?number (?:between|from) (\d{1,9}) (?:and|to) (\d{1,9})$/); if (range) { const a = Math.min(range[1], range[2]), b = Math.max(range[1], range[2]); return say(`I pick ${a + Math.floor(r() * (b - a + 1))}.`, 'think'); }
  const ws = wordSum(q); if (ws) return say(`That makes ${ws.unit}${ws.unit ? ws.v.toFixed(2).replace(/\.00$/, '') : ws.v.toLocaleString('en-GB', { maximumFractionDigits: 4 })}.`, 'think');
  const conv = convert(q); if (conv) return say(conv, 'think');
  const now = ctx.now || new Date(), until = daysUntil(s, now); if (until) return say(until);
  if (has(/\b(date|day)\b.*\btomorrow$/) && has(/^what/)) return say(`Tomorrow is ${new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.`);
  if (has(/\bjoke\b|make me laugh/)) return say(pick(JOKES, r), 'cheer');
  const n = sum(q); if (n !== null) return say(pick([`That makes ${n.toLocaleString('en-GB', { maximumFractionDigits: 6 })}.`, `The answer is ${n.toLocaleString('en-GB', { maximumFractionDigits: 6 })}.`], r), 'think');
  if (has(/what('s| is) the time|what time is it|^time$/)) return say(`It’s ${ctx.time}.`);
  if (has(/what('s| is)? (the date|today's date|day is it|day it is|is today)|what day|^date$/) && !has(/task|plan/)) return say(`Today is ${ctx.date}.`);
  const tom = has(/tomorrow/);
  if (has(/\b(weather|forecast|temperature|umbrella|rain|raining|snow|sunny|cold|hot|warm|coat|jacket|degrees)\b/) && !has(/^(why|who|how (does|do|is|are))\b|^what (is|are|causes) (a |an |the )?(rain|snow|cold|heat)\w*$|mean|define|spell|another word|sentence/)) {
    if (!w) return say('I can’t see the weather right now. Check your connection, then ask me again.', '', { topic: 'weather' });
    const d = tom ? w.tomorrow : w.today; if (!d) return say('I don’t have tomorrow’s forecast yet.');
    const wet = d.rain >= 50 ? `There’s ${an(d.rain + '%').replace(/^an? (8|11|18)/, 'an $1')} chance of rain, so take an umbrella.` : d.rain >= 20 ? `There’s a ${d.rain}% chance of rain, so an umbrella might be wise.`.replace(/a (8\d?%)/, 'an $1') : 'Rain looks unlikely.';
    const coat = d.maxC < 10 ? ' Wrap up warm.' : d.maxC > 24 ? ' Drink plenty of water.' : '';
    return say(tom ? `Tomorrow in ${w.place} looks ${d.desc}, between ${d.min} and ${d.max}. ${wet}${coat}` : `It’s ${w.now} and ${w.desc} in ${w.place}, and it feels like ${w.feels}. Today’s high is ${d.max}. ${wet}${coat}`, '', { topic: 'weather' });
  }
  if (has(/\bdo i have (left|today|tomorrow|on)\b|what('s| is) left|what('s| is) on( (for )?(today|tomorrow))?$|\banything (on |planned )?(for )?(today|tomorrow)|\b(finished|done) everything\b|am i (free|done)\b/) || has(/\b(tasks?|to ?do|to-do|schedule|plans?|planned|busy|agenda|next)\b/) && has(/\b(what|do i|my|how many|am i|any|anything|show|tell|next|left)\b/)) {
    const all = tom ? ctx.tomorrow : ctx.day, left = all.filter(t => !t.done), name = t => t.title + (t.time ? ` at ${t.time}` : '');
    if (!all.length) return say(`You have nothing planned ${tom ? 'tomorrow' : 'today'}. A good day for a nap in the sun.`, '', { topic: 'tasks' });
    if (!left.length) return say('Everything is done. I’m proud of you.', 'cheer', { topic: 'tasks' });
    if (has(/next|first/)) return say(`Next is ${name(left.find(t => t.time && !t.late) || left[0])}.`, '', { topic: 'tasks' });
    return say(`You have ${left.length} thing${left.length > 1 ? 's' : ''} ${tom ? 'planned tomorrow' : 'left today'}: ${list(left.slice(0, 6).map(name))}${left.length > 6 ? `, and ${left.length - 6} more` : ''}.`, '', { topic: 'tasks' });
  }
  if (has(/\b(news|headlines?)\b/)) return ctx.news.length ? say(`Here’s the UK news from the BBC. ${ctx.news.slice(0, 3).map(end).join(' ')}`) : say('I don’t have any headlines right now.');
  if (has(/\b(quote|philosophy|wisdom|wise)\b/) && s.split(' ').length < 9 && !has(/mean|define|who|what is phil/)) return say(`“${ctx.quote.text}” That’s ${ctx.quote.by}.`, 'think');
  if (has(/\b(history|historical|on this day|fun fact|a fact|random fact)\b/) && s.split(' ').length < 9 && !has(/^who|mean|define|history of/)) return say(`In ${ctx.fact.year < 0 ? -ctx.fact.year + ' BC' : ctx.fact.year}: ${end(ctx.fact.text)}`);

  const spell = s.match(/^(?:how (?:do|would) you |can you )?spell (?:the word )?["“']?([a-z'-]+)/); if (spell) { const f = await look(spell[1], ctx); return f ? say(`${cap(spell[1])} is spelled ${[...spell[1].toUpperCase()].join(', ')}.`) : say(`I don’t have “${spell[1]}” in my dictionary, so it may be misspelled.`, 'think'); }
  const syn = s.match(/(?:synonyms?|another word|other words?|similar words?|words? like)(?: (?:for|of|to))? (?:the word )?["“']?([a-z-]+)/); if (syn) { const f = await look(syn[1], ctx), a = f ? [...new Set(f.senses.flatMap(x => x[3]))] : []; return a.length ? say(`Instead of ${f.word}, you could say ${a.length > 1 ? list(a.slice(0, 5)).replace(/ and ([^,]*)$/, ' or $1') : a[0]}.`) : say(`I can’t think of another word for ${syn[1]}.`, 'think'); }
  const sen = s.match(/(?:sentence|example)s? (?:with|using|for|of|containing) (?:the word )?["“']?([a-z'-]+)/) || s.match(/\buse (?:the word )?["“']?([a-z'-]+)["”']? in a sentence/);
  if (sen) { const f = await look(sen[1], ctx), x = f?.senses.find(y => y[2]); if (x) return say(`Here’s one: “${cap(end(x[2]))}”`); if (f) return say(`I looked up “${f.word}” in my dictionary, and it means ${f.senses[0][1]}.`); return say(`I don’t know the word “${sen[1]}”.`, 'think'); }
  const def = s.match(/^(?:what (?:does|do) (?:the word )?|define |meaning of |what(?:'?s| is) the (?:meaning|definition) of (?:the word )?|definition of )["“']?([a-z'-]+)["”']?(?: mean)?$/); if (def) { const f = await look(def[1], ctx); if (f) return say(define(f, r), 'think'); return say(`I don’t have “${def[1]}” in my dictionary.`, 'think', { ask: q }); }
  const one = s.match(/^(?:what(?:'s| is| are) (?:an? |the )?)?([a-z'-]+)$/); if (one && !/^(who|what|why|when|where|how|yes|no|ok|okay|sure|maybe|it|this|that)$/.test(one[1])) { const f = await look(one[1], ctx); if (f) return say(define(f, r), 'think'); }

  if (has(/^(yes|yeah|yep|ok|okay|sure|no|nope)$/)) return say('Meow. Ask me something, and I’ll do my best.');
  if (has(/^(who|what|where|when|which|why|how|is|are|was|were|did|does|do|can|tell me|explain|capital|history of|facts about)\b/) && !has(/\b(i|my|me|you|your|should|we|us)\b(?! about)/)) {
    const a = await ctx.wiki(s.replace(/^(?:can you |please )?(?:tell me about|explain) /, '')).catch(() => null);
    if (a) return say(pick(['Here’s what I found. ', 'I looked it up. ', 'My whiskers found this. '], r) + a.text, 'think', { link: a.url, title: a.title, ask: q });
    return say('I couldn’t look that up just now. Shall I ask Claude?', 'think', { ask: q });
  }
  return say(pick(['That one is too clever for a cat. Shall I ask Claude?', 'I’m not sure how to answer that. Claude would know.', 'Hmm. That’s beyond my whiskers. Shall I ask Claude?'], r), 'think', { ask: q });
}
