import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dataDir = path.resolve('src/data');
const files = ['chapters-01-10.ts', 'chapters-11-20.ts', 'chapters-21-30.ts'];

const EXPECTED = {
  1: ['affinity', 'fledgling', 'hackneyed', 'incessant', 'opulence', 'proximity', 'sagacious', 'suppliant', 'unassailable', 'voluminous'],
  2: ['brusque', 'dispassionate', 'effervescent', 'indefatigable', 'misanthrope', 'morose', 'nonchalance', 'progeny', 'stoic', 'voracious'],
  3: ['coalesce', 'decadence', 'exemplary', 'exuberance', 'incidental', 'insolvent', 'parsimonious', 'prodigal', 'surreptitious', 'writhe'],
  4: ['brevity', 'clemency', 'frivolous', 'heist', 'lampoon', 'querulous', 'reproach', 'respite', 'torpor', 'unscathed'],
  5: ['copious', 'dearth', 'eloquent', 'jargon', 'levity', 'meander', 'peripheral', 'substantiate', 'unobtrusive', 'vacillate'],
  6: ['appall', 'cognizant', 'commiserate', 'expedient', 'hindrance', 'kindle', 'lavish', 'ludicrous', 'negligent', 'scrutinize'],
  7: ['clamor', 'contract', 'duplicity', 'equivocal', 'irresolute', 'rescind', 'stagnant', 'uniform', 'untenable', 'vilify'],
  8: ['affable', 'apocryphal', 'desultory', 'garbled', 'irascible', 'loquacious', 'obtuse', 'opaque', 'paucity', 'recapitulate'],
  9: ['accolade', 'assuage', 'cacophony', 'censure', 'diatribe', 'edifice', 'gravity', 'infraction', 'profane', 'somber'],
  10: ['blasphemy', 'enmity', 'erroneous', 'garner', 'heretic', 'incite', 'languish', 'peruse', 'recluse', 'renounce'],
  11: ['aesthetic', 'catalyst', 'disparage', 'ingratiate', 'insipid', 'peerless', 'propriety', 'virtuoso', 'vitriolic', 'whimsical'],
  12: ['amicable', 'devious', 'dissonance', 'efface', 'garrulous', 'immutable', 'ponderous', 'predecessor', 'rebuff', 'static'],
  13: ['acquiesce', 'articulate', 'belittle', 'bombastic', 'conciliatory', 'delineate', 'diffident', 'laconic', 'scanty', 'subjugate'],
  14: ['anarchy', 'authoritarian', 'depravity', 'meager', 'predilection', 'quixotic', 'salutary', 'suppress', 'temerity', 'turbulence'],
  15: ['callous', 'desecrate', 'evanescent', 'heed', 'indolent', 'paragon', 'provincial', 'steadfast', 'supercilious', 'usurp'],
  16: ['buoyant', 'enervate', 'incorrigible', 'inexorable', 'irrefutable', 'marred', 'parochial', 'partisan', 'pique', 'satirical'],
  17: ['cajole', 'capitulate', 'egregious', 'premonition', 'prestigious', 'reverent', 'stupor', 'sycophant', 'urbane', 'zany'],
  18: ['aberration', 'composure', 'congenital', 'elusive', 'extol', 'formidable', 'inscrutable', 'precocious', 'trepidation', 'virulent'],
  19: ['accommodate', 'clairvoyant', 'contiguous', 'debilitate', 'obliterate', 'officious', 'preclude', 'spurn', 'stealthy', 'taciturn'],
  20: ['cordial', 'defame', 'discordant', 'grueling', 'indict', 'indoctrinate', 'submissive', 'sullen', 'thwart', 'wanton'],
  21: ['assiduous', 'caustic', 'chastise', 'elucidate', 'exalt', 'fallacious', 'hypocrisy', 'insurgent', 'placid', 'trite'],
  22: ['colloquial', 'crass', 'discerning', 'hyperbole', 'incisive', 'judicious', 'prerogative', 'tacit', 'tactless', 'whet'],
  23: ['ameliorate', 'assent', 'haphazard', 'incontrovertible', 'intangible', 'negate', 'potent', 'rigorous', 'spurious', 'therapeutic'],
  24: ['altercation', 'circumspect', 'deference', 'guile', 'impassive', 'malevolent', 'placate', 'pugnacious', 'tirade', 'volatile'],
  25: ['capricious', 'catharsis', 'discrepancy', 'ephemeral', 'induce', 'phenomenon', 'rectify', 'resolution', 'retract', 'serene'],
  26: ['abstemious', 'abstruse', 'astute', 'aversion', 'diminutive', 'eclectic', 'extraneous', 'hardy', 'intractable', 'soporific'],
  27: ['abstract', 'archaic', 'engender', 'erudite', 'fervor', 'iconoclast', 'laudable', 'painstaking', 'pompous', 'renown'],
  28: ['convivial', 'equanimity', 'lassitude', 'listless', 'mollify', 'paradigm', 'profusion', 'recalcitrant', 'resigned', 'surmise'],
  29: ['ambivalence', 'anomaly', 'biased', 'credulous', 'despot', 'incipient', 'nefarious', 'prodigious', 'servile', 'temper'],
  30: ['arduous', 'ascetic', 'blithe', 'deprecate', 'didactic', 'eulogy', 'gratuitous', 'raze', 'tawdry', 'unimpeachable'],
};

const errors = [];
const chapters = [];
for (const file of files) {
  const module = await import(pathToFileURL(path.join(dataDir, file)).href);
  chapters.push(...(module.chapters ?? module.default ?? []));
}

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const allowedParts = new Set(['noun', 'verb', 'adjective', 'adverb']);
const seenIds = new Set();

if (chapters.length !== 30) errors.push(`Expected 30 chapters, found ${chapters.length}`);

for (const [numberKey, expectedWords] of Object.entries(EXPECTED)) {
  const number = Number(numberKey);
  const chapter = chapters.find((item) => item.number === number);
  if (!chapter) {
    errors.push(`Missing chapter ${number}`);
    continue;
  }
  if (!Array.isArray(chapter.words) || chapter.words.length !== 10) {
    errors.push(`Chapter ${number}: expected 10 words, found ${chapter.words?.length ?? 0}`);
    continue;
  }
  const actualWords = chapter.words.map((word) => word.id);
  if (actualWords.join(',') !== expectedWords.join(',')) {
    errors.push(
      `Chapter ${number}: word list differs.\n  expected: ${expectedWords.join(', ')}\n  actual:   ${actualWords.join(', ')}`,
    );
  }

  for (const word of chapter.words) {
    const where = `Chapter ${number} / ${word.id ?? '?'}`;
    if (!word.id || word.id !== word.word?.toLowerCase()) {
      errors.push(`${where}: id must equal the lowercase word`);
    }
    if (seenIds.has(word.id)) errors.push(`${where}: duplicate id`);
    seenIds.add(word.id);
    if (!allowedParts.has(word.partOfSpeech)) errors.push(`${where}: invalid part of speech`);
    if (typeof word.ipa !== 'string' || !/^\/.+\/$/.test(word.ipa)) errors.push(`${where}: IPA must be wrapped in slashes`);
    if (typeof word.say !== 'string' || !/[A-Z]{2,}/.test(word.say)) errors.push(`${where}: respelling must stress a syllable in CAPS`);
    for (const field of ['meaning', 'usage', 'forms', 'prompt']) {
      if (typeof word[field] !== 'string' || word[field].trim().length < 12) {
        errors.push(`${where}: ${field} is missing or too short`);
      }
    }
    if (typeof word.usage === 'string' && !/memory hook/i.test(word.usage)) {
      errors.push(`${where}: usage is missing a memory hook`);
    }
    if (!Array.isArray(word.examples) || word.examples.length !== 2) {
      errors.push(`${where}: expected exactly two examples`);
    } else {
      const first = word.examples[0];
      const pattern = new RegExp(`\\b${escape(word.word)}\\b`, 'i');
      if (typeof first !== 'string' || !pattern.test(first)) {
        errors.push(`${where}: examples[0] must contain the exact headword for cloze quizzes`);
      }
      if (word.examples.some((example) => typeof example !== 'string' || example.trim().length < 20)) {
        errors.push(`${where}: example is missing or too short`);
      }
    }
    if (!Array.isArray(word.synonyms) || word.synonyms.length < 2 || word.synonyms.length > 3) {
      errors.push(`${where}: expected 2-3 synonyms`);
    } else if (word.synonyms.some((synonym) => synonym.toLowerCase() === word.word.toLowerCase())) {
      errors.push(`${where}: synonym must not repeat the headword`);
    }
    if (!Array.isArray(word.antonyms) || word.antonyms.length < 1 || word.antonyms.length > 2) {
      errors.push(`${where}: expected 1-2 antonyms`);
    }
    if (word.antonyms?.some?.((item) => !item || item === '—' || item === '-')) {
      errors.push(`${where}: antonym is empty`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Data validation failed with ${errors.length} problem(s):\n`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Data validation passed: 30 chapters, 300 unique words, all fields complete.');
console.log('Headword check: Chapter 24 includes "guile" and "tirade".');
