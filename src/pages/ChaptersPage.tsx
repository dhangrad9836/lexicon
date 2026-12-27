import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { chapters, getChapterWords } from '../data';
import { chapterProgress, useProgress } from '../lib/progress';
import { twoDigits } from '../lib/format';

type Filter = 'all' | 'not-started' | 'in-progress' | 'complete';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All chapters' },
  { value: 'not-started', label: 'Not started' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'complete', label: 'Complete' },
];

export function ChaptersPage() {
  const { progressFor } = useProgress();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const allRows = useMemo(
    () =>
      chapters.map((chapter) => {
        const words = getChapterWords(chapter.number);
        return {
          chapter,
          words,
          progress: chapterProgress(words, progressFor),
        };
      }),
    [progressFor],
  );

  const filterCounts = useMemo(() => {
    const counts: Record<Filter, number> = {
      all: allRows.length,
      'not-started': 0,
      'in-progress': 0,
      complete: 0,
    };
    for (const row of allRows) counts[row.progress.state] += 1;
    return counts;
  }, [allRows]);

  const trimmedQuery = query.trim().toLowerCase();

  const rows = useMemo(() => {
    return allRows
      .filter((row) => filter === 'all' || row.progress.state === filter)
      .map((row) => {
        if (!trimmedQuery) return { ...row, matchedWords: [] as typeof row.words };
        const chapterMatch =
          `chapter ${row.chapter.number}`.includes(trimmedQuery) ||
          String(row.chapter.number) === trimmedQuery;
        const matchedWords = row.words.filter((word) => {
          const haystack = [
            word.word,
            word.meaning,
            word.usage,
            word.synonyms.join(' '),
            word.forms,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(trimmedQuery);
        });
        if (!chapterMatch && matchedWords.length === 0) return null;
        return { ...row, matchedWords };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  }, [allRows, filter, trimmedQuery]);

  const matchedWordCount = rows.reduce(
    (sum, row) => sum + (trimmedQuery ? row.matchedWords.length : row.words.length),
    0,
  );

  return (
    <div className="page chapters-page">
      <header className="page-header chapters-header">
        <div>
          <p className="eyebrow">The collection</p>
          <h1>
            Thirty chapters. <em>One word at a time.</em>
          </h1>
          <p className="page-lede">
            Each chapter holds ten words. Study the list, flip through the cards, then prove you
            know them with a quick quiz. Your progress saves in this browser.
          </p>
        </div>
        <div className="header-ornament" aria-hidden="true">
          <span>30</span>
          <small>chapters</small>
        </div>
      </header>

      <div className="library-toolbar">
        <div className="search-box">
          <Search size={18} aria-hidden="true" />
          <label className="sr-only" htmlFor="chapter-search">
            Search chapters or words
          </label>
          <input
            id="chapter-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search words, meanings, or chapters..."
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div className="filter-row" role="group" aria-label="Filter chapters by progress">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`filter-pill ${filter === item.value ? 'is-active' : ''}`}
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
            >
              {item.label}
              <span>{filterCounts[item.value]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="results-meta" aria-live="polite">
        <p>
          {trimmedQuery ? (
            <>
              <strong>{rows.length}</strong> {rows.length === 1 ? 'chapter' : 'chapters'} and{' '}
              <strong>{matchedWordCount}</strong> {matchedWordCount === 1 ? 'word' : 'words'} match
              “{query.trim()}”
            </>
          ) : (
            <>
              Showing <strong>{rows.length}</strong> of {allRows.length} chapters
            </>
          )}
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="empty-panel">
          <div className="empty-icon">
            <Search size={22} aria-hidden="true" />
          </div>
          <h2>No chapters match that search.</h2>
          <p>Try a shorter word, a different spelling, or clear the filters.</p>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <div className="chapter-grid">
          {rows.map(({ chapter, words, progress, matchedWords }) => {
            const orderedWords =
              trimmedQuery && matchedWords.length > 0
                ? [...matchedWords, ...words.filter((word) => !matchedWords.includes(word))]
                : words;
            const shownWords = orderedWords.slice(0, 4);
            return (
              <a
                className="chapter-card"
                key={chapter.number}
                href={`#/chapter/${chapter.number}`}
                aria-label={`Open Chapter ${chapter.number}`}
              >
                <div className="chapter-card-top">
                  <div className="chapter-card-number">
                    <span>Chapter</span>
                    <strong>{twoDigits(chapter.number)}</strong>
                  </div>
                  <span className={`status-badge status-${progress.state}`}>
                    {progress.state === 'complete'
                      ? 'Complete'
                      : progress.state === 'in-progress'
                        ? 'In progress'
                        : 'Not started'}
                  </span>
                </div>
                <div className="chapter-card-words">
                  {shownWords.map((word) => (
                    <span
                      key={word.id}
                      className={`preview-word ${
                        trimmedQuery && matchedWords.includes(word) ? 'is-match' : ''
                      }`}
                    >
                      {word.word}
                    </span>
                  ))}
                  <span className="preview-more">+{words.length - shownWords.length} more</span>
                </div>
                <div className="chapter-card-progress">
                  <div className="chapter-progress-copy">
                    <span>{progress.mastered} of 10 mastered</span>
                    <span>{progress.percent}%</span>
                  </div>
                  <div className="bar bar-on-light">
                    <span style={{ width: `${progress.percent}%` }} />
                  </div>
                </div>
                <div className="chapter-card-link">
                  <span>Open chapter</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
