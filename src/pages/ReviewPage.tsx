import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { QuizRunner } from '../components/QuizRunner';
import { overallStats, reviewWords, useProgress } from '../lib/progress';
import { randomWords } from '../lib/quiz';
import { pluralize } from '../lib/format';
import type { FlatWord } from '../data';

interface ReviewPageProps {
  mode: 'overview' | 'practice';
  practiceSet?: 'queue' | 'random';
  onOpenWord: (id: string) => void;
}

function ReviewOverview({ onOpenWord }: { onOpenWord: (id: string) => void }) {
  const { state, progressFor } = useProgress();
  const queue = reviewWords(progressFor);
  const stats = overallStats(state, progressFor);
  const roundSize = Math.min(10, queue.length);

  return (
    <div className="page review-page">
      <header className="page-header review-header">
        <div>
          <p className="eyebrow">Spaced review</p>
          <h1>
            Make it <em>stick.</em>
          </h1>
          <p className="page-lede">
            Words you mark as “Still learning” or miss in a quiz wait here. Review them while the
            memory is still fresh, and they move into your everyday vocabulary.
          </p>
        </div>
        <div className="review-header-card">
          <div className="review-header-icon">
            <RefreshCw size={22} aria-hidden="true" />
          </div>
          <div>
            <strong>{queue.length}</strong>
            <span>{queue.length === 1 ? 'word to review' : 'words to review'}</span>
          </div>
        </div>
      </header>

      {queue.length === 0 ? (
        <section className="review-empty">
          <div className="empty-icon">
            <CheckCircle2 size={24} aria-hidden="true" />
          </div>
          <p className="eyebrow">All clear</p>
          <h2>Nothing is waiting for review.</h2>
          <p>
            Mark a word as “Still learning” in its notes, or miss one in a quiz, and it will show
            up here. You can also jump straight into a mixed round of ten random words.
          </p>
          <div className="review-empty-actions">
            <a className="button button-primary button-large" href="#/review/practice/random">
              <Shuffle size={17} aria-hidden="true" /> Practice 10 random words
            </a>
            <a className="button button-secondary button-large" href="#/chapters">
              Browse chapters
            </a>
          </div>
        </section>
      ) : (
        <>
          <div className="review-actions-row">
            <a className="review-cta review-cta-primary" href="#/review/practice/queue">
              <div className="review-cta-icon">
                <RefreshCw size={22} aria-hidden="true" />
              </div>
              <div className="review-cta-copy">
                <p className="eyebrow">Recommended</p>
                <h2>Review your tricky words</h2>
                <p>
                  {roundSize === queue.length
                    ? `One short round covers all ${pluralize(queue.length, 'word')} in your queue.`
                    : `A round covers the ${roundSize} words you have missed most. Your queue has ${queue.length}.`}
                </p>
              </div>
              <span className="review-cta-arrow">
                Start round <ArrowRight size={16} aria-hidden="true" />
              </span>
            </a>

            <a className="review-cta review-cta-secondary" href="#/review/practice/random">
              <div className="review-cta-icon">
                <Shuffle size={21} aria-hidden="true" />
              </div>
              <div className="review-cta-copy">
                <p className="eyebrow">Mix it up</p>
                <h2>Mixed review</h2>
                <p>Ten random words from across all thirty chapters.</p>
              </div>
              <span className="review-cta-arrow">
                Start round <ArrowRight size={16} aria-hidden="true" />
              </span>
            </a>
          </div>

          <section className="queue-section" aria-labelledby="queue-title">
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">Your queue</p>
                <h2 id="queue-title">Words to revisit</h2>
              </div>
              <p className="queue-meta">
                {stats.learning} learning · {stats.mastered} mastered overall
              </p>
            </div>
            <div className="queue-list">
              {queue.map((word, index) => {
                const progress = progressFor(word.id);
                return (
                  <button
                    type="button"
                    className="queue-row"
                    key={word.id}
                    onClick={() => onOpenWord(word.id)}
                  >
                    <span className="queue-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="queue-word-main">
                      <span className="queue-word-title">
                        <strong>{word.word}</strong>
                        <span className="pos-tag">{word.partOfSpeech}</span>
                        <span className="queue-chapter">Chapter {word.chapter}</span>
                      </span>
                      <span className="queue-meaning">{word.meaning}</span>
                    </span>
                    <span className="queue-badges">
                      <span className={`status-dot status-${progress.status}`}>
                        {progress.status === 'mastered' ? 'Mastered' : 'Learning'}
                      </span>
                      {progress.wrong > 0 && (
                        <span className="missed-badge">
                          Missed {progress.wrong}×
                        </span>
                      )}
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className="queue-chevron" />
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}

      <section className="review-method" aria-label="How review works">
        <div className="method-step">
          <span>1</span>
          <div>
            <strong>Notice the gap</strong>
            <p>Flashcard ratings and quiz answers show which words need another pass.</p>
          </div>
        </div>
        <div className="method-step">
          <span>2</span>
          <div>
            <strong>Recall without clues</strong>
            <p>Review rounds ask you to pull the word from memory in different ways.</p>
          </div>
        </div>
        <div className="method-step">
          <span>3</span>
          <div>
            <strong>Use it for real</strong>
            <p>Write your own sentence in the word notes. A word you use is a word you keep.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ReviewPractice({
  practiceSet,
  onOpenWord,
}: {
  practiceSet: 'queue' | 'random';
  onOpenWord: (id: string) => void;
}) {
  const { progressFor } = useProgress();
  const [words] = useState<FlatWord[]>(() => {
    if (practiceSet === 'random') return randomWords(10);
    return reviewWords(progressFor).slice(0, 10);
  });
  const isQueue = practiceSet === 'queue';

  if (words.length === 0) {
    return (
      <div className="page">
        <div className="empty-panel">
          <div className="empty-icon">
            <Sparkles size={22} aria-hidden="true" />
          </div>
          <h1>Your review queue is empty.</h1>
          <p>Nothing needs attention right now. Try a mixed round instead.</p>
          <div className="empty-actions">
            <a className="button button-primary" href="#/review/practice/random">
              <Shuffle size={16} aria-hidden="true" /> Mixed review
            </a>
            <a className="button button-secondary" href="#/review">
              <ArrowLeft size={16} aria-hidden="true" /> Back to review
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page quiz-page">
      <div className="quiz-page-head">
        <a className="back-link" href="#/review">
          <ArrowLeft size={15} aria-hidden="true" /> Back to review
        </a>
      </div>
      <QuizRunner
        title={isQueue ? 'Review queue' : 'Mixed review'}
        words={words}
        chapter={null}
        backHref="#/review"
        backLabel="Back to review"
        onOpenWord={onOpenWord}
      />
    </div>
  );
}

export function ReviewPage({ mode, practiceSet = 'queue', onOpenWord }: ReviewPageProps) {
  if (mode === 'practice') {
    return <ReviewPractice key={practiceSet} practiceSet={practiceSet} onOpenWord={onOpenWord} />;
  }
  return <ReviewOverview onOpenWord={onOpenWord} />;
}
