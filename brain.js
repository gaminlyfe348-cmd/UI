// What Cattings says. Answers come from the app's own data, the built-in dictionary (dict/), or Wikipedia.
// It is a set of rules, not an AI model: anything it can't answer is offered to Claude.
const pick = (a, r) => a[Math.floor(r() * a.length)];
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const cap = s => s[0].toUpperCase() + s.slice(1), an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const end = s => /[.!?…]$/.test(s) ? s : s + '.';

export function sum(text) { // small, safe calculator: numbers and + - * / ( ) only
  const s = text.toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/plus/g, '+').replace(/minus/g, '-').replace(/times|multiplied by|(?<=\d\s*)x(?=\s*\d)|×/g, '*').replace(/divided by|over|÷/g, '/');
  const m = s.match(/[\d.(][\d\s.+\-*/()]*[\d)]/); if (!m || !/\d\s*[-+*/]\s*[\d(]/.test(m[0]) || /[a-z]/.test(s.replace(/what(?:'s| is)?|calculate|work out|how much is|equals?|is|the|sum|of/g, ''))) return null;
  const t = m[0].match(/\d+\.?\d*|\.\d+|[-+*/()]/g); let i = 0;
  const atom = () => { if (t[i] === '-') { i++; return -atom(); } if (t[i] === '(') { i++; const v = add(); if (t[i++] !== ')') throw 0; return v; } const v = Number(t[i++]); if (Number.isNaN(v)) throw 0; return v; };
  const mul = () => { let v = atom(); while (t[i] === '*' || t[i] === '/') v = t[i++] === '*' ? v * atom() : v / atom(); return v; };
  const add = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; };
  try { const v = add(); return i === t.length && Number.isFinite(v) ? +v.toFixed(6) : null; } catch { return null; }
}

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

// ctx: { now, day, tomorrow, weather, news, fact, quote, dict(shard), wiki(question), rnd }
export async function reply(raw, ctx) {
  const r = ctx.rnd || Math.random, q = raw.trim().replace(/[’‘]/g, "'").replace(/^(?:hey |hi |ok |okay )?cattings[,!. ]+(?=\S)/i, ''), s = q.toLowerCase().replace(/[?!.]+$/, '').trim(), has = re => re.test(s), w = ctx.weather;
  const say = (text, move, extra) => ({ say: text, move, ...extra });
  if (has(/^(hi|hello|hey|hiya|good (morning|afternoon|evening)|meow|miaow|cattings)\b/) && s.split(' ').length < 5) return say(pick(['Meow! Hello. It’s lovely to see you.', 'Hello! I was hoping you’d visit.', 'Hi there. I’m wide awake and ready to help.'], r), 'wave');
  if (has(/\bhow are you|how('s| is) it going|are you (ok|okay|alright|well)\b/)) return say(pick(['I’m very well, thank you. I found a warm spot on your screen.', 'Purrfectly fine, thanks. How is your day going?', 'A little sleepy, but happy to be here with you.'], r));
  if (has(/(what('s| is) your name|who are you|what are you)\b/)) return say('I’m Cattings, your tabby cat in the black shades. I look after your tasks, and I know the weather, the news and 75,000 English words.', 'wave');
  if (has(/are you (an? )?(ai|real|robot|claude|human|alive)|who made you/)) return say('I’m a cat made of code. I answer from rules, a dictionary and Wikipedia, so I don’t really think. Claude built me, and I can pass harder questions to Claude.');
  if (has(/what can you do|^help$|how do (i|you) use/)) return say('Ask me about your tasks, the weather, the news, a word’s meaning, a sum, or a person, place or thing. You can also say “remind me to call Mum at 5”, or tell me to dance.');
  if (has(/\b(thanks|thank you|cheers|good (cat|boy|girl|kitty)|well done)\b/)) return say(pick(['You’re welcome. Purr.', 'Any time. That made my tail swish.', 'Happy to help.'], r), 'cheer');
  if (has(/^(bye|goodbye|good ?night|see you)\b/)) return say(pick(['Goodbye for now. I’ll be right here.', 'Sleep well. I’ll keep your screen warm.'], r), 'sleep');
  if (has(/\bi love you|you('re| are) (cute|lovely|great|the best|adorable)/)) return say('I’m very fond of you too. Purr.', 'cheer');
  if (has(/\bi('m| am| feel)( feeling)?( so| very| really| a bit| quite)? (sad|down|lonely|upset|stressed|anxious|worried|tired|exhausted|bored|overwhelmed)\b/)) return has(/bored/) ? say('Then let’s fix that. Ask me for a joke or a fact, or tell me to dance.', 'jump') : has(/tired|exhausted/) ? say('Rest is important. If you can, take a proper break, and leave the smaller tasks for tomorrow.', 'sleep') : say('I’m sorry you’re feeling that way. I’ll sit with you. If it doesn’t lift, talking to someone you trust can really help.');
  if (has(/\bjoke\b|make me laugh/)) return say(pick(JOKES, r), 'cheer');
  const n = sum(q); if (n !== null) return say(pick([`That makes ${n.toLocaleString('en-GB', { maximumFractionDigits: 6 })}.`, `The answer is ${n.toLocaleString('en-GB', { maximumFractionDigits: 6 })}.`], r), 'think');
  if (has(/what('s| is) the time|what time is it|^time$/)) return say(`It’s ${ctx.time}.`);
  if (has(/what('s| is)? (the date|today's date|day is it|day it is|is today)|what day|^date$/) && !has(/task|plan/)) return say(`Today is ${ctx.date}.`);
  const tom = has(/tomorrow/);
  if (has(/\b(weather|forecast|temperature|umbrella|rain|raining|snow|sunny|cold|hot|warm|coat|jacket|degrees)\b/) && !has(/^(why|who|how (does|do|is|are))\b|^what (is|are|causes) (a |an |the )?(rain|snow|cold|heat)\w*$|mean|define|spell|another word|sentence/)) {
    if (!w) return say('I can’t see the weather right now. Check your connection, then ask me again.');
    const d = tom ? w.tomorrow : w.today; if (!d) return say('I don’t have tomorrow’s forecast yet.');
    const wet = d.rain >= 50 ? `There’s ${an(d.rain + '%').replace(/^an? (8|11|18)/, 'an $1')} chance of rain, so take an umbrella.` : d.rain >= 20 ? `There’s a ${d.rain}% chance of rain, so an umbrella might be wise.`.replace(/a (8\d?%)/, 'an $1') : 'Rain looks unlikely.';
    const coat = d.maxC < 10 ? ' Wrap up warm.' : d.maxC > 24 ? ' Drink plenty of water.' : '';
    return say(tom ? `Tomorrow in ${w.place} looks ${d.desc}, between ${d.min} and ${d.max}. ${wet}${coat}` : `It’s ${w.now} and ${w.desc} in ${w.place}, and it feels like ${w.feels}. Today’s high is ${d.max}. ${wet}${coat}`);
  }
  if (has(/\bdo i have (left|today|tomorrow|on)\b|what('s| is) left/) || has(/\b(tasks?|to ?do|to-do|schedule|plans?|planned|busy|agenda|next)\b/) && has(/\b(what|do i|my|how many|am i|any|anything|show|tell|next|left)\b/)) {
    const all = tom ? ctx.tomorrow : ctx.day, left = all.filter(t => !t.done), name = t => t.title + (t.time ? ` at ${t.time}` : '');
    if (!all.length) return say(`You have nothing planned ${tom ? 'tomorrow' : 'today'}. A good day for a nap in the sun.`);
    if (!left.length) return say('Everything is done. I’m proud of you.', 'cheer');
    if (has(/next|first/)) return say(`Next is ${name(left.find(t => t.time && !t.late) || left[0])}.`);
    return say(`You have ${left.length} thing${left.length > 1 ? 's' : ''} ${tom ? 'planned tomorrow' : 'left today'}: ${list(left.slice(0, 6).map(name))}${left.length > 6 ? `, and ${left.length - 6} more` : ''}.`);
  }
  if (has(/\b(news|headlines?)\b/)) return ctx.news.length ? say(`Here’s the UK news from the BBC. ${ctx.news.slice(0, 3).map(end).join(' ')}`) : say('I don’t have any headlines right now.');
  if (has(/\b(quote|philosophy|wisdom|wise)\b/) && s.split(' ').length < 9 && !has(/mean|define|who|what is phil/)) return say(`“${ctx.quote.text}” That’s ${ctx.quote.by}.`, 'think');
  if (has(/\b(history|historical|on this day|fun fact|a fact|random fact)\b/) && s.split(' ').length < 9 && !has(/^who|mean|define|history of/)) return say(`In ${ctx.fact.year < 0 ? -ctx.fact.year + ' BC' : ctx.fact.year}: ${end(ctx.fact.text)}`);

  const spell = s.match(/^(?:how (?:do|would) you |can you )?spell (?:the word )?["“']?([a-z'-]+)/); if (spell) { const f = await look(spell[1], ctx); return f ? say(`${cap(spell[1])} is spelled ${[...spell[1].toUpperCase()].join(', ')}.`) : say(`I don’t have “${spell[1]}” in my dictionary, so it may be misspelled.`, 'think'); }
  const syn = s.match(/(?:synonyms?|another word|other words?|similar words?|words? like)(?: (?:for|of|to))? (?:the word )?["“']?([a-z-]+)/); if (syn) { const f = await look(syn[1], ctx), a = f ? [...new Set(f.senses.flatMap(x => x[3]))] : []; return a.length ? say(`Instead of ${f.word}, you could say ${a.length > 1 ? list(a.slice(0, 5)).replace(/ and ([^,]*)$/, ' or $1') : a[0]}.`) : say(`I can’t think of another word for ${syn[1]}.`, 'think'); }
  const sen = s.match(/(?:sentence|example)s? (?:with|using|for|of|containing) (?:the word )?["“']?([a-z'-]+)/) || s.match(/\buse (?:the word )?["“']?([a-z'-]+)["”']? in a sentence/);
  if (sen) { const f = await look(sen[1], ctx), x = f?.senses.find(y => y[2]); if (x) return say(`Here’s one: “${cap(end(x[2]))}”`); if (f) return say(`I looked up “${f.word}” in my dictionary, and it means ${f.senses[0][1]}.`); return say(`I don’t know the word “${sen[1]}”.`, 'think'); }
  const def = s.match(/^(?:what (?:does|do) (?:the word )?|define |meaning of |what(?:'s| is) the (?:meaning|definition) of (?:the word )?|definition of )["“']?([a-z'-]+)["”']?(?: mean)?$/); if (def) { const f = await look(def[1], ctx); if (f) return say(define(f, r), 'think'); return say(`I don’t have “${def[1]}” in my dictionary.`, 'think', { ask: q }); }
  const one = s.match(/^(?:what(?:'s| is| are) (?:an? |the )?)?([a-z'-]+)$/); if (one && !/^(who|what|why|when|where|how|yes|no|ok|okay|sure|maybe|it|this|that)$/.test(one[1])) { const f = await look(one[1], ctx); if (f) return say(define(f, r), 'think'); }

  if (has(/^(yes|yeah|yep|ok|okay|sure|no|nope)$/)) return say('Meow. Ask me something, and I’ll do my best.');
  if (has(/^(who|what|where|when|which|why|how|is|are|was|were|did|does|do|can|tell me|explain|capital|history of|facts about)\b/) && !has(/\b(i|my|me|you|your|should|we|us)\b(?! about)/)) {
    const a = await ctx.wiki(s.replace(/^(?:can you |please )?(?:tell me about|explain) /, '')).catch(() => null);
    if (a) return say(pick(['Here’s what I found. ', 'I looked it up. ', 'My whiskers found this. '], r) + a.text, 'think', { link: a.url, title: a.title, ask: q });
    return say('I couldn’t look that up just now. Shall I ask Claude?', 'think', { ask: q });
  }
  return say(pick(['That one is too clever for a cat. Shall I ask Claude?', 'I’m not sure how to answer that. Claude would know.', 'Hmm. That’s beyond my whiskers. Shall I ask Claude?'], r), 'think', { ask: q });
}
