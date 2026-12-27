import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronRight,
  Layers,
  ListChecks,
} from 'lucide-react';
import { Flashcards } from '../components/Flashcards';
import { QuizRunner } from '../components/QuizRunner';
import { getChapter, getChapterWords, TOTAL_CHAPTERS } from '../data';
import { chapterProgress, useProgress } from '../lib/progress';
import { twoDigits } from '../lib/format';

export type ChapterMode = 'learn' | 'flashcards' | 'quiz';

interface ChapterPageProps {
  chapterNumber: number;
  mode: ChapterMode;
  onOpenWord: (id: string) => void;
}

const STATUS_LABEL: Record<string, string> = {
  new: 'Not rated',
  learning: 'Learning',
  mastered: 'Mastered',
};

export function ChapterPage({ chapterNumber, mode, onOpenWord }: ChapterPageProps) {
  const { progressFor, setLastChapter, toggleBookmark } = useProgress();
  const chapter = getChapter(chapterNumber);
  const tabsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (chapter) setLastChapter(chapter.number);
  }, [chapter, setLastChapter]);

  useEffect(() => {
    if (mode === 'learn' || !chapter) return;
    if (!window.matchMedia('(max-width: 980px)').matches) return;
    const frame = window.requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({
        block: 'start',
        behavior: 'instant' as ScrollBehavior,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [mode, chapter]);

  if (!chapter) {
    return (
      <div className="page">
        <div className="empty-panel">
          <p className="eyebrow">Chapter not found</p>
          <h1>There is no chapter {chapterNumber}.</h1>
          <p>The collection runs from Chapter 1 to Chapter {TOTAL_CHAPTERS}.</p>
          <a className="button button-primary" href="#/chapters">
            <ArrowLeft size={16} aria-hidden="true" /> Back to all chapters
          </a>
        </div>
      </div>
    );
  }

  const words = getChapterWords(chapter.number);
  const progress = chapterProgress(words, progressFor);
  const base = `#/chapter/${chapter.number}`;
  const tabs: { mode: ChapterMode; label: string; href: string; icon: typeof BookOpen }[] = [
    { mode: 'learn', label: 'Word list', href: base, icon: BookOpen },
    { mode: 'flashcards', label: 'Flashcards', href: `${base}/flashcards`, icon: Layers },
    { mode: 'quiz', label: 'Quiz', href: `${base}/quiz`, icon: ListChecks },
  ];

  return (
    <div className="page chapter-page">
      <header className="chapter-hero">
        <div className="chapter-hero-main">
          <a className="hero-back" href="#/chapters">
            <ArrowLeft size={15} aria-hidden="true" /> All chapters
          </a>
          <p className="eyebrow eyebrow-light">
            Chapter {twoDigits(chapter.number)} of {TOTAL_CHAPTERS}
          </p>
          <h1>
            Chapter {chapter.number}
          </h1>
          <p className="chapter-hero-sub">
            Ten words to read, remember, and use. Take them one at a time, then test the whole set.
          </p>
          <div className="chapter-hero-words" aria-label="Words in this chapter">
            {words.slice(0, 5).map((word) => (
              <button
                type="button"
                key={word.id}
                className="hero-word-chip"
                onClick={() => onOpenWord(word.id)}
              >
                {word.word}
              </button>
            ))}
            <span className="hero-word-more">+5 more</span>
          </div>
        </div>
        <div className="chapter-hero-side">
          <span className="hero-ghost-number" aria-hidden="true">
            {twoDigits(chapter.number)}
          </span>
          <div className="chapter-hero-progress">
            <div className="chapter-hero-progress-top">
              <span>{progress.mastered} of 10 mastered</span>
              <span>{progress.percent}%</span>
            </div>
            <div className="bar bar-on-dark">
              <span style={{ width: `${progress.percent}%` }} />
            </div>
            <p>
              {progress.state === 'complete'
                ? 'Chapter complete. Revisit any time.'
                : progress.state === 'in-progress'
                  ? `${progress.explored} of 10 words explored. Keep going.`
                  : 'Fresh chapter. Start with the word list.'}
            </p>
          </div>
        </div>
      </header>

      <nav className="mode-tabs" aria-label="Chapter study modes" ref={tabsRef}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <a
              key={tab.mode}
              href={tab.href}
              className={`mode-tab ${mode === tab.mode ? 'is-active' : ''}`}
              aria-current={mode === tab.mode ? 'page' : undefined}
            >
              <Icon size={17} aria-hidden="true" />
              {tab.label}
            </a>
          );
        })}
      </nav>

      {mode === 'learn' && (
        <section className="learn-panel" aria-labelledby="word-list-title">
          <div className="learn-head">
            <div>
              <p className="eyebrow">Word list</p>
              <h2 id="word-list-title">Meet the ten words</h2>
            </div>
            <p>
              Select any word to open its full notes: plain meaning, memory hook, everyday
              examples, and a place to write your own sentence.
            </p>
          </div>

          <div className="word-list">
            {words.map((word, index) => {
              const wordProgress = progressFor(word.id);
              return (
                <div className="word-row-wrap" key={word.id}>
                  <button
                    type="button"
                    className="word-row"
                    onClick={() => onOpenWord(word.id)}
                    aria-label={`Open notes for ${word.word}`}
                  >
                    <span className="word-index" aria-hidden="true">
                      {twoDigits(index + 1)}
                    </span>
                    <span className="word-row-main">
                      <span className="word-row-title">
                        <strong>{word.word}</strong>
                        <span className="pos-tag">{word.partOfSpeech}</span>
                      </span>
                      <span className="word-row-pron">
                        {word.ipa} <span aria-hidden="true">·</span> {word.say}
                      </span>
                    </span>
                    <span className="word-row-def">{word.meaning}</span>
                    <span className="word-row-meta">
                      <span className={`status-dot status-${wordProgress.status}`}>
                        {STATUS_LABEL[wordProgress.status]}
                      </span>
                      <ChevronRight size={18} aria-hidden="true" />
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`word-bookmark ${wordProgress.bookmarked ? 'is-saved' : ''}`}
                    onClick={() => toggleBookmark(word.id)}
                    aria-label={
                      wordProgress.bookmarked
                        ? `Remove ${word.word} from saved words`
                        : `Save ${word.word}`
                    }
                    aria-pressed={wordProgress.bookmarked}
                  >
                    <Bookmark
                      size={17}
                      fill={wordProgress.bookmarked ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="learn-footer">
            <p>
              <strong>Next step:</strong> test yourself with flashcards, then take the chapter
              quiz to lock the words in.
            </p>
            <div className="learn-footer-actions">
              <a className="button button-secondary" href={`${base}/flashcards`}>
                <Layers size={16} aria-hidden="true" /> Use flashcards
              </a>
              <a className="button button-primary" href={`${base}/quiz`}>
                Take the quiz <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      {mode === 'flashcards' && (
        <Flashcards words={words} chapterNumber={chapter.number} onOpenWord={onOpenWord} />
      )}

      {mode === 'quiz' && (
        <QuizRunner
          title={`Chapter ${chapter.number} quiz`}
          words={words}
          chapter={chapter.number}
          backHref={base}
          backLabel="Back to word list"
          onOpenWord={onOpenWord}
        />
      )}
    </div>
  );
}
