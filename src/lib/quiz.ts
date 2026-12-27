import { allWords, type FlatWord } from '../data';

export type QuizKind = 'word' | 'meaning' | 'cloze';

export interface QuizQuestion {
  id: string;
  kind: QuizKind;
  wordId: string;
  instruction: string;
  stem: string;
  options: string[];
  answer: string;
}

export const QUIZ_KIND_LABEL: Record<QuizKind, string> = {
  word: 'Find the word',
  meaning: 'Find the meaning',
  cloze: 'Fill in the blank',
};

const KINDS: QuizKind[] = ['word', 'cloze', 'meaning'];

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function makeClozeSentence(word: FlatWord): string | null {
  const sentence = word.examples[0];
  const pattern = new RegExp(`\\b${escapeRegExp(word.word)}\\b`, 'i');
  if (!pattern.test(sentence)) return null;
  return sentence.replace(pattern, '_____');
}

function uniqueOptions(correct: string, candidates: string[]): string[] {
  const chosen: string[] = [];
  for (const candidate of candidates) {
    if (candidate !== correct && !chosen.includes(candidate)) chosen.push(candidate);
    if (chosen.length === 3) break;
  }
  return shuffle([correct, ...chosen]);
}

function buildQuestion(word: FlatWord, requestedKind: QuizKind): QuizQuestion {
  const pool = shuffle(allWords.filter((entry) => entry.id !== word.id));
  const cloze = makeClozeSentence(word);
  const kind: QuizKind = requestedKind === 'cloze' && !cloze ? 'word' : requestedKind;

  if (kind === 'word') {
    return {
      id: `${word.id}-word`,
      kind,
      wordId: word.id,
      instruction: 'Which word means the following?',
      stem: word.meaning,
      options: uniqueOptions(
        word.word,
        pool.map((entry) => entry.word),
      ),
      answer: word.word,
    };
  }

  if (kind === 'meaning') {
    return {
      id: `${word.id}-meaning`,
      kind,
      wordId: word.id,
      instruction: 'What does this word mean?',
      stem: word.word,
      options: uniqueOptions(
        word.meaning,
        pool.map((entry) => entry.meaning),
      ),
      answer: word.meaning,
    };
  }

  return {
    id: `${word.id}-cloze`,
    kind,
    wordId: word.id,
    instruction: 'Which word completes the sentence?',
    stem: cloze ?? word.examples[0],
    options: uniqueOptions(
      word.word,
      pool.map((entry) => entry.word),
    ),
    answer: word.word,
  };
}

/**
 * Builds a quiz with one question for each selected word, up to `count`.
 * Question kinds rotate so the learner meets each word from different angles.
 */
export function buildQuiz(words: FlatWord[], count = 10): QuizQuestion[] {
  const chosen = shuffle(words).slice(0, count);
  return chosen.map((word, index) => buildQuestion(word, KINDS[index % KINDS.length]));
}

export function randomWords(count: number): FlatWord[] {
  return shuffle(allWords).slice(0, count);
}
