export const QUOTES = `The unexamined life is not worth living.|Socrates, in Plato’s Apology
One swallow does not make a summer, neither does one fine day.|Aristotle, Nicomachean Ethics
Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.|Marcus Aurelius, Meditations
The best way of avenging thyself is not to become like the wrong doer.|Marcus Aurelius, Meditations
No longer talk at all about the kind of man that a good man ought to be, but be such.|Marcus Aurelius, Meditations
Men are disturbed not by things, but by the views which they take of things.|Epictetus, Enchiridion
It is not that we have a short time to live, but that we waste a lot of it.|Seneca, On the Shortness of Life
We suffer more often in imagination than in reality.|Seneca, Letters to Lucilius
Nothing, Lucilius, is ours, except time.|Seneca, Letters to Lucilius
Nothing is enough for the man to whom enough is too little.|Epicurus, Vatican Sayings
Nature loves to hide.|Heraclitus, Fragments
The journey of a thousand li commenced with a single step.|Laozi, Tao Te Ching
He who knows other men is discerning; he who knows himself is intelligent.|Laozi, Tao Te Ching
Learning without thought is labour lost; thought without learning is perilous.|Confucius, Analects
What you do not want done to yourself, do not do to others.|Confucius, Analects
The greatest thing in the world is to know how to belong to oneself.|Michel de Montaigne, Essays
Reading maketh a full man; conference a ready man; and writing an exact man.|Francis Bacon, Of Studies
It is not enough to have a good mind; the main thing is to use it well.|René Descartes, Discourse on the Method
The heart has its reasons, which reason does not know.|Blaise Pascal, Pensées
Man is but a reed, the most feeble thing in nature; but he is a thinking reed.|Blaise Pascal, Pensées
All things excellent are as difficult as they are rare.|Baruch Spinoza, Ethics
No man’s knowledge here can go beyond his experience.|John Locke, Essay Concerning Human Understanding
A wise man proportions his belief to the evidence.|David Hume, Enquiry Concerning Human Understanding
Be a philosopher; but, amidst all your philosophy, be still a man.|David Hume, Enquiry Concerning Human Understanding
Man is born free, and everywhere he is in chains.|Jean-Jacques Rousseau, The Social Contract
We must cultivate our garden.|Voltaire, Candide
Have courage to use your own reason!|Immanuel Kant, What Is Enlightenment?
I do not wish them to have power over men; but over themselves.|Mary Wollstonecraft, A Vindication of the Rights of Woman
He who knows only his own side of the case, knows little of that.|John Stuart Mill, On Liberty
A foolish consistency is the hobgoblin of little minds.|Ralph Waldo Emerson, Self-Reliance
Our life is frittered away by detail. Simplify, simplify.|Henry David Thoreau, Walden
Time is but the stream I go a-fishing in.|Henry David Thoreau, Walden
What does not kill me makes me stronger.|Friedrich Nietzsche, Twilight of the Idols
Without music, life would be a mistake.|Friedrich Nietzsche, Twilight of the Idols
The art of being wise is the art of knowing what to overlook.|William James, The Principles of Psychology
Those who cannot remember the past are condemned to repeat it.|George Santayana, The Life of Reason
The limits of my language mean the limits of my world.|Ludwig Wittgenstein, Tractatus`.split('\n').map(l => { const [text, by] = l.split('|'); return { text, by }; });

// Shown only when Wikipedia's "on this day" list is unavailable.
export const FACTS = [
  [1215, 'King John of England sealed Magna Carta at Runnymede.'],
  [1687, 'Isaac Newton published the Principia, setting out his laws of motion and universal gravitation.'],
  [1783, 'The first free flight carrying people in a hot air balloon took off in Paris, in a Montgolfier balloon.'],
  [1804, 'Haiti declared independence after the only slave revolt to found a nation.'],
  [1869, 'The first transcontinental railroad across the United States was completed at Promontory Summit, Utah.'],
  [1893, 'New Zealand became the first self-governing country to give women the vote in national elections.'],
  [1903, 'The Wright brothers’ longest flight on their first day of powered flying lasted 59 seconds.'],
  [1911, 'Roald Amundsen’s expedition became the first to reach the South Pole.'],
  [1928, 'Alexander Fleming noticed that a mould was killing bacteria in his laboratory, which led to penicillin.'],
  [1969, 'Apollo 11 landed the first two people on the Moon.'],
  [1977, 'Voyager 1 was launched. It later became the first spacecraft to enter interstellar space.'],
  [1989, 'The Berlin Wall was opened after dividing the city for 28 years.'],
].map(([year, text]) => ({ year, text }));

export const PRESETS = [
  ['Email', 'mailto:', 'mail'], ['Messages', 'sms:', 'chat'], ['Phone', 'tel:', 'phone'], ['Maps', 'https://maps.google.com', 'pin'],
  ['Gmail', 'https://mail.google.com', 'mail'], ['Outlook', 'https://outlook.live.com/mail', 'mail'], ['Apple Mail', 'message://', 'mail'], ['Apple Weather', 'weather://', 'part'],
  ['WhatsApp', 'https://wa.me/', 'chat'], ['Messenger', 'https://www.messenger.com', 'chat'], ['Google Calendar', 'https://calendar.google.com', 'cal'],
  ['YouTube', 'https://www.youtube.com', 'play'], ['Spotify', 'https://open.spotify.com', 'play'], ['GitHub', 'https://github.com', 'link'],
].map(([name, url, icon]) => ({ name, url, icon }));
