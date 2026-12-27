import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Layers,
  RefreshCw,
  Target,
  Volume2,
} from 'lucide-react';
import {
  chapters,
  getChapterWords,
  getWordOfTheDay,
  TOTAL_CHAPTERS,
  TOTAL_WORDS,
} from '../data';
import {
  chapterProgress,
  overallStats,
  reviewWords,
  useProgress,
} from '../lib/progress';
import { formatLongDate, pluralize, speakWord, twoDigits } from '../lib/format';

interface DashboardProps {
  onOpenWord: (id: string) => void;
}

export function Dashboard({ onOpenWord }: DashboardProps) {
  const { state, progressFor, setLastChapter } = useProgress();
  const stats = overallStats(state, progressFor);
  const queue = reviewWords(progressFor);
  const dailyWord = getWordOfTheDay();
  const dateLabel = formatLongDate();

  const statsByChapter = chapters.map((chapter) => ({
    chapter,
    progress: chapterProgress(getChapterWords(chapter.number), progressFor),
  }));
  const chaptersComplete = statsByChapter.filter((item) => item.progress.state === 'complete').length;
  const nextUnfinished =
    statsByChapter.find((item) => item.progress.state !== 'complete') ?? statsByChapter[0];
  const resumeItem =
    (state.lastChapter
      ? statsByChapter.find((item) => item.chapter.number === state.lastChapter)
      : null) ?? nextUnfinished;
  const resumeWords = getChapterWords(resumeItem.chapter.number);
  const resumeIndex = chapters.findIndex((chapter) => chapter.number === resumeItem.chapter.number);
  const shelf = Array.from({ length: 4 }, (_, offset) => {
    const index = (resumeIndex + offset) % chapters.length;
    const chapter = chapters[index];
    return {
      chapter,
      progress: chapterProgress(getChapterWords(chapter.number), progressFor),
    };
  });
  const percent = Math.round((stats.mastered / TOTAL_WORDS) * 100);

  return (
    <div className="page dashboard-page">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <p className="eyebrow">{dateLabel} · Your word studio</p>
          <h1>
            Build a vocabulary <em>you actually use.</em>
          </h1>
          <p className="hero-lede">
            Thirty chapters. Three hundred advanced words. Learn each one in plain English, then
            make it part of your everyday conversations.
          </p>
          <div className="hero-actions">
            <a
              className="button button-primary button-large"
              href={`#/chapter/${resumeItem.chapter.number}`}
              onClick={() => setLastChapter(resumeItem.chapter.number)}
            >
              Continue Chapter {resumeItem.chapter.number}
              <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a className="button button-secondary button-large" href="#/chapters">
              Browse all chapters
            </a>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack" aria-hidden="true">
              <span>A</span>
              <span>L</span>
              <span>V</span>
            </div>
            <p>
              <strong>Learn → recall → use.</strong> Every word comes with examples, a memory hook,
              and a prompt to write your own sentence.
            </p>
          </div>
        </div>

        <div className="daily-stack">
          <div className="daily-card-back daily-card-back-two" aria-hidden="true" />
          <div className="daily-card-back daily-card-back-one" aria-hidden="true" />
          <article className="daily-card">
            <div className="daily-card-top">
              <span className="daily-label">Word of the day</span>
              <span className="daily-pos">{dailyWord.partOfSpeech}</span>
            </div>
            <div className="daily-word-row">
              <h2 className="daily-word">{dailyWord.word}</h2>
            </div>
            <div className="daily-pron-row">
              <p className="daily-pron">
                {dailyWord.ipa} <span aria-hidden="true">·</span> {dailyWord.say}
              </p>
              <button
                type="button"
                className="daily-listen"
                onClick={() => speakWord(dailyWord.word)}
                aria-label={`Hear the pronunciation of ${dailyWord.word}`}
              >
                <Volume2 size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="daily-meaning">{dailyWord.meaning}</p>
            <div className="daily-card-foot">
              <span>Chapter {dailyWord.chapter}</span>
              <button
                type="button"
                className="daily-open"
                onClick={() => onOpenWord(dailyWord.id)}
              >
                Explore the word <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>
          <div className="daily-sticker" aria-hidden="true">
            <span>{TOTAL_WORDS}</span>
            <small>words</small>
          </div>
        </div>
      </section>

      <section className="stats-strip" aria-label="Your progress at a glance">
        <article className="stat-card">
          <div className="stat-icon stat-icon-forest">
            <BookOpen size={18} aria-hidden="true" />
          </div>
          <div className="stat-copy">
            <p className="stat-value">
              {stats.mastered}
              <span> / {TOTAL_WORDS}</span>
            </p>
            <p className="stat-label">Words mastered</p>
            <p className="stat-hint">{stats.learning} still in progress</p>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-icon-coral">
            <Layers size={18} aria-hidden="true" />
          </div>
          <div className="stat-copy">
            <p className="stat-value">
              {chaptersComplete}
              <span> / {TOTAL_CHAPTERS}</span>
            </p>
            <p className="stat-label">Chapters complete</p>
            <p className="stat-hint">{percent}% of the whole collection</p>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-icon-gold">
            <Target size={18} aria-hidden="true" />
          </div>
          <div className="stat-copy">
            <p className="stat-value">
              {stats.accuracy === null ? '—' : `${stats.accuracy}%`}
            </p>
            <p className="stat-label">Quiz accuracy</p>
            <p className="stat-hint">
              {stats.quizzesTaken === 0
                ? 'Take a quiz to start tracking'
                : `${pluralize(stats.quizzesTaken, 'round')} taken`}
            </p>
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-icon-sage">
            <Bookmark size={18} aria-hidden="true" />
          </div>
          <div className="stat-copy">
            <p className="stat-value">{stats.saved}</p>
            <p className="stat-label">Saved words</p>
            <p className="stat-hint">In your personal notebook</p>
          </div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="continue-card">
          <div className="continue-head">
            <div>
              <p className="eyebrow">
                {resumeItem.progress.explored > 0 ? 'Pick up where you left off' : 'Start here'}
              </p>
              <h2>Chapter {resumeItem.chapter.number}</h2>
            </div>
            <div className="continue-number" aria-hidden="true">
              {twoDigits(resumeItem.chapter.number)}
            </div>
          </div>
          <p className="continue-desc">
            {resumeItem.progress.mastered === 10
              ? 'You have mastered this set. Revisit it or move on to the next chapter.'
              : resumeItem.progress.explored === 0
                ? 'Ten words are waiting. Read them, flip through the flashcards, then try the quiz.'
                : `${resumeItem.progress.mastered} mastered and ${resumeItem.progress.learning} in progress. Finish the set while it is fresh.`}
          </p>
          <div className="continue-words" aria-label="Words in this chapter">
            {resumeWords.slice(0, 5).map((word) => (
              <button
                type="button"
                key={word.id}
                className="continue-word"
                onClick={() => onOpenWord(word.id)}
              >
                {word.word}
              </button>
            ))}
            <span className="continue-more">+{resumeWords.length - 5} more</span>
          </div>
          <div className="continue-progress">
            <div className="continue-progress-copy">
              <span>{resumeItem.progress.mastered} of 10 mastered</span>
              <span>{resumeItem.progress.percent}%</span>
            </div>
            <div className="bar bar-on-light">
              <span style={{ width: `${resumeItem.progress.percent}%` }} />
            </div>
          </div>
          <div className="continue-actions">
            <a className="button button-primary" href={`#/chapter/${resumeItem.chapter.number}`}>
              Study the chapter <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              className="button button-secondary"
              href={`#/chapter/${resumeItem.chapter.number}/quiz`}
            >
              Quiz me
            </a>
          </div>
        </article>

        <article className="review-card">
          <div className="review-card-icon">
            <RefreshCw size={20} aria-hidden="true" />
          </div>
          <p className="eyebrow">Spaced review</p>
          <h2>{queue.length > 0 ? 'Keep these words warm.' : 'Your review queue is clear.'}</h2>
          <p className="review-desc">
            {queue.length > 0
              ? `${pluralize(queue.length, 'word')} marked as learning or missed in a quiz. A short round now makes them stick.`
              : 'Words you mark as “Still learning” or miss in a quiz arrive here automatically.'}
          </p>
          {queue.length > 0 ? (
            <>
              <div className="review-words">
                {queue.slice(0, 4).map((word) => (
                  <button
                    type="button"
                    className="review-word-chip"
                    key={word.id}
                    onClick={() => onOpenWord(word.id)}
                  >
                    {word.word}
                  </button>
                ))}
                {queue.length > 4 && <span className="review-more">+{queue.length - 4} more</span>}
              </div>
              <a className="button button-dark-wide" href="#/review">
                Review tricky words <ArrowRight size={16} aria-hidden="true" />
              </a>
            </>
          ) : (
            <a className="button button-dark-wide" href="#/review/practice/random">
              Try a mixed review <ArrowRight size={16} aria-hidden="true" />
            </a>
          )}
        </article>
      </section>

      <section className="shelf-section">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">On your shelf</p>
            <h2>Up next in the collection</h2>
          </div>
          <a className="text-link" href="#/chapters">
            View all {TOTAL_CHAPTERS} chapters <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
        <div className="shelf-grid">
          {shelf.map(({ chapter, progress }) => {
            const words = getChapterWords(chapter.number);
            return (
              <a
                className="shelf-card"
                key={chapter.number}
                href={`#/chapter/${chapter.number}`}
              >
                <div className="shelf-card-top">
                  <span className="shelf-number">{twoDigits(chapter.number)}</span>
                  <span className={`status-badge status-${progress.state}`}>
                    {progress.state === 'complete'
                      ? 'Complete'
                      : progress.state === 'in-progress'
                        ? 'In progress'
                        : 'Not started'}
                  </span>
                </div>
                <p className="shelf-chapter">Chapter {chapter.number}</p>
                <p className="shelf-words">
                  {words
                    .slice(0, 3)
                    .map((word) => word.word)
                    .join(' · ')}{' '}
                  <span>+7</span>
                </p>
                <div className="bar bar-on-light shelf-bar">
                  <span style={{ width: `${progress.percent}%` }} />
                </div>
                <div className="shelf-foot">
                  <span>{progress.mastered}/10 mastered</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
