// Someone in trouble comes before anything else Cattings does: before tricks, tasks, answers and Claude.
// Both places he lives use this one check, on the words exactly as typed. The help is shown, not read aloud, in case others are near.
const HARM = /\b(kill(ing)? my ?self|kill me|(end|ending|take|taking) (it all|my (own )?life)|(want|wanna|going|gonna|ready|trying|tempted|might|will|i'll) (to )?end it(?: all| now| tonight| today)?$|suicid\w*|unalive|(want|wanna|going|ready|remind me|add|have) (to )?die|don't want to (live|be alive|be here|exist|wake up)|(no|any) (reason|point) (to|in) (live|living)|(hurt|harm|cut|hang|shoot|drown|starv)(e|t?ing)? my ?self|self[- ]?harm(ing)?|(take|taking) an overdose|better off dead|(wish|want) (i was|i were|to be) dead)\b/;
const NOW = /\b(it's|this is|having|there's) (an emergency|a heart attack|a stroke|a fire)\b|can(?:'t|not| not) breathe|\b(house|home|flat|kitchen|room|building|car|bed|oven|hair|clothes) (is|are|'s|has caught|caught) (on )?fire\b/;
const TAKEN = /\b(took|taken|had|have) an? (\w+ )?overdose\b|\boverdosed\b|\b(took|taken|swallowed|had) (way |far )?too many (\w+ )?(pills|tablets|paracetamol|painkillers|sleeping)\b/; // already happened, so 999 comes first
const PAIN = /\bchest pains?\b|\bchest (hurts|is hurting|feels tight|is tight)\b|\b(face|mouth) (is |has )?droop(ing|ed|s)?\b|\b(had|has|have) a (stroke|heart attack)\b/, ASKING = /^(?:(?:hi|hey|hello|cattings)[,!. ]+)*(what|why|how|when|who|which|where|define|tell me|can|could|does|do|is|are)\b/; // "what causes chest pain" is a question
const CALL = /\b(call|need|get) (me )?(an |the )?(ambulance|police|fire brigade)\b(?! station)/;
const ERRAND = /^(?:(?:hi|hey|hello|ok|okay|please|cattings|can you|could you|will you|would you)[,!. ]+)*(add|remind me|new task)\b/; // "remind me to call the police on Monday" is a task
export function help(raw) {
  const s = raw.toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim().replace(/\b(dont|cant|its|theres)\b/g, w => w.slice(0, -1) + "'" + w.slice(-1));
  if (TAKEN.test(s)) return { say: 'Call 999 now, even if you feel fine. Tell them what was taken, how much and when. I can’t make the call for you. Samaritans are there too, free, day or night, on 116 123.', move: 'quiet', topic: 'help', link: 'tel:999', linkText: 'Call 999' };
  if (HARM.test(s)) return { say: 'I’m really sorry it feels this bad. Please talk to a person right now. In the UK you can call Samaritans free, day or night, on 116 123. If you’re in danger, call 999.', move: 'quiet', topic: 'help', link: 'tel:116123', linkText: 'Call Samaritans' };
  if (NOW.test(s) || (PAIN.test(s) && !ASKING.test(s)) || (CALL.test(s) && !ERRAND.test(s))) return { say: 'Call 999 now. I can’t make the call for you. If it’s not life-threatening, call NHS 111.', move: 'quiet', topic: 'help', link: 'tel:999', linkText: 'Call 999' };
  return null;
}
