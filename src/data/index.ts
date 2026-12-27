import type { Chapter, WordEntry } from './types';
import chapters01to10 from './chapters-01-10';
import chapters11to20 from './chapters-11-20';
import chapters21to30 from './chapters-21-30';

export type FlatWord = WordEntry & { chapter: number };

export const chapters: Chapter[] = [
  ...chapters01to10,
  ...chapters11to20,
  ...chapters21to30,
].sort((a, b) => a.number - b.number);

export const allWords: FlatWord[] = chapters.flatMap((chapter) =>
  chapter.words.map((word) => ({ ...word, chapter: chapter.number })),
);

export const wordMap: Map<string, FlatWord> = new Map(
  allWords.map((word) => [word.id, word]),
);

export const TOTAL_WORDS = allWords.length;
export const TOTAL_CHAPTERS = chapters.length;

export function getChapter(number: number): Chapter | undefined {
  return chapters.find((chapter) => chapter.number === number);
}

export function getChapterWords(number: number): FlatWord[] {
  return allWords.filter((word) => word.chapter === number);
}

export function getWordOfTheDay(date = new Date()): FlatWord {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return allWords[((dayNumber % TOTAL_WORDS) + TOTAL_WORDS) % TOTAL_WORDS];
}

export type { Chapter, WordEntry };
