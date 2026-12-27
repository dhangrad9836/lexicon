import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { allWords, type FlatWord } from '../data';

export type WordStatus = 'new' | 'learning' | 'mastered';

export interface WordProgress {
  status: WordStatus;
  correct: number;
  wrong: number;
  lastSeen: number | null;
  bookmarked: boolean;
  note: string;
}

export interface QuizAttempt {
  id: string;
  label: string;
  chapter: number | null;
  correct: number;
  total: number;
  at: number;
}

export interface ProgressState {
  version: 1;
  words: Record<string, WordProgress>;
  attempts: QuizAttempt[];
  lastChapter: number | null;
}

export const EMPTY_WORD_PROGRESS: WordProgress = {
  status: 'new',
  correct: 0,
  wrong: 0,
  lastSeen: null,
  bookmarked: false,
  note: '',
};

const STORAGE_KEY = 'lexicon-progress-v1';

function freshState(): ProgressState {
  return { version: 1, words: {}, attempts: [], lastChapter: null };
}

function sanitizeWord(raw: unknown): WordProgress {
  const value = (raw ?? {}) as Partial<WordProgress>;
  const status: WordStatus =
    value.status === 'learning' || value.status === 'mastered' ? value.status : 'new';
  return {
    status,
    correct: typeof value.correct === 'number' ? value.correct : 0,
    wrong: typeof value.wrong === 'number' ? value.wrong : 0,
    lastSeen: typeof value.lastSeen === 'number' ? value.lastSeen : null,
    bookmarked: Boolean(value.bookmarked),
    note: typeof value.note === 'string' ? value.note : '',
  };
}

function loadState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const words: Record<string, WordProgress> = {};
    if (parsed.words && typeof parsed.words === 'object') {
      for (const [id, value] of Object.entries(parsed.words)) {
        if (allWords.some((word) => word.id === id)) {
          words[id] = sanitizeWord(value);
        }
      }
    }
    const attempts = Array.isArray(parsed.attempts)
      ? parsed.attempts.filter(
          (attempt): attempt is QuizAttempt =>
            Boolean(attempt) &&
            typeof attempt.id === 'string' &&
            typeof attempt.correct === 'number' &&
            typeof attempt.total === 'number',
        )
      : [];
    return {
      version: 1,
      words,
      attempts: attempts.slice(0, 50),
      lastChapter:
        typeof parsed.lastChapter === 'number' && parsed.lastChapter >= 1 && parsed.lastChapter <= 30
          ? parsed.lastChapter
          : null,
    };
  } catch {
    return freshState();
  }
}

interface ProgressContextValue {
  state: ProgressState;
  progressFor: (id: string) => WordProgress;
  setStatus: (id: string, status: WordStatus) => void;
  toggleBookmark: (id: string) => void;
  saveNote: (id: string, note: string) => void;
  recordAnswer: (id: string, correct: boolean) => void;
  recordAttempt: (attempt: Omit<QuizAttempt, 'id' | 'at'>) => void;
  setLastChapter: (chapter: number) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be unavailable in private mode. The session still works in memory.
    }
  }, [state]);

  const value = useMemo<ProgressContextValue>(() => {
    const updateWord = (id: string, updater: (current: WordProgress) => WordProgress) => {
      setState((previous) => {
        const current = previous.words[id] ?? EMPTY_WORD_PROGRESS;
        return {
          ...previous,
          words: { ...previous.words, [id]: updater({ ...current }) },
        };
      });
    };

    const progressFor = (id: string): WordProgress => {
      const stored = state.words[id];
      return stored ? { ...EMPTY_WORD_PROGRESS, ...stored } : { ...EMPTY_WORD_PROGRESS };
    };

    return {
      state,
      progressFor,
      setStatus: (id, status) => {
        updateWord(id, (current) => ({
          ...current,
          status,
          lastSeen: Date.now(),
        }));
      },
      toggleBookmark: (id) => {
        updateWord(id, (current) => ({ ...current, bookmarked: !current.bookmarked }));
      },
      saveNote: (id, note) => {
        updateWord(id, (current) => ({ ...current, note }));
      },
      recordAnswer: (id, correct) => {
        updateWord(id, (current) => {
          const nextCorrect = current.correct + (correct ? 1 : 0);
          const nextWrong = current.wrong + (correct ? 0 : 1);
          let status: WordStatus = current.status;
          if (correct) {
            if (current.status === 'new') status = 'learning';
            else if (current.status === 'learning' && nextCorrect >= 2) status = 'mastered';
          } else {
            status = 'learning';
          }
          return {
            ...current,
            correct: nextCorrect,
            wrong: nextWrong,
            status,
            lastSeen: Date.now(),
          };
        });
      },
      recordAttempt: (attempt) => {
        setState((previous) => ({
          ...previous,
          attempts: [
            {
              ...attempt,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              at: Date.now(),
            },
            ...previous.attempts,
          ].slice(0, 50),
          lastChapter: attempt.chapter !== null ? attempt.chapter : previous.lastChapter,
        }));
      },
      setLastChapter: (chapter) => {
        setState((previous) =>
          previous.lastChapter === chapter ? previous : { ...previous, lastChapter: chapter },
        );
      },
      resetProgress: () => setState(freshState()),
    };
  }, [state]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}

export interface ChapterProgress {
  explored: number;
  learning: number;
  mastered: number;
  total: number;
  percent: number;
  state: 'not-started' | 'in-progress' | 'complete';
}

export function chapterProgress(
  words: FlatWord[],
  progressFor: (id: string) => WordProgress,
): ChapterProgress {
  let learning = 0;
  let mastered = 0;
  for (const word of words) {
    const status = progressFor(word.id).status;
    if (status === 'learning') learning += 1;
    if (status === 'mastered') mastered += 1;
  }
  const total = words.length;
  const explored = learning + mastered;
  return {
    explored,
    learning,
    mastered,
    total,
    percent: total === 0 ? 0 : Math.round((mastered / total) * 100),
    state:
      total > 0 && mastered === total
        ? 'complete'
        : explored > 0
          ? 'in-progress'
          : 'not-started',
  };
}

export function overallStats(state: ProgressState, progressFor: (id: string) => WordProgress) {
  let learning = 0;
  let mastered = 0;
  let saved = 0;
  for (const word of allWords) {
    const progress = progressFor(word.id);
    if (progress.status === 'learning') learning += 1;
    if (progress.status === 'mastered') mastered += 1;
    if (progress.bookmarked) saved += 1;
  }
  const totalAnswers = state.attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const totalCorrect = state.attempts.reduce((sum, attempt) => sum + attempt.correct, 0);
  return {
    learning,
    mastered,
    saved,
    explored: learning + mastered,
    accuracy: totalAnswers === 0 ? null : Math.round((totalCorrect / totalAnswers) * 100),
    quizzesTaken: state.attempts.length,
  };
}

export function reviewWords(progressFor: (id: string) => WordProgress): FlatWord[] {
  return allWords
    .filter((word) => {
      const progress = progressFor(word.id);
      return progress.status === 'learning' || (progress.wrong > 0 && progress.status !== 'mastered');
    })
    .sort((a, b) => {
      const pa = progressFor(a.id);
      const pb = progressFor(b.id);
      if (pb.wrong !== pa.wrong) return pb.wrong - pa.wrong;
      return (pa.lastSeen ?? 0) - (pb.lastSeen ?? 0);
    });
}
