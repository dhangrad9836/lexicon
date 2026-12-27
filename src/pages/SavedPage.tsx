import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Search,
  X,
} from 'lucide-react';
import { allWords } from '../data';
import { useProgress } from '../lib/progress';

interface SavedPageProps {
  onOpenWord: (id: string) => void;
}

const STATUS_LABEL: Record<string, string> = {
  new: 'Not rated',
  learning: 'Learning',
  mastered: 'Mastered',
};

export function SavedPage({ onOpenWord }: SavedPageProps) {
  const { progressFor, toggleBookmark } = useProgress();
  const [query, setQuery] = useState('');

  const saved = allWords.filter((word) => progressFor(word.id).bookmarked);
  const trimmed = query.trim().toLowerCase();
  const filtered = trimmed
    ? saved.filter((word) =>
        `${word.word} ${word.meaning} ${word.synonyms.join(' ')} ${word.partOfSpeech}`
          .toLowerCase()
          .includes(trimmed),
      )
    : saved;

  return (
    <div className="page saved-page">
      <header className="page-header saved-header">
        <div>
          <p className="eyebrow">Your notebook</p>
          <h1>
            Saved <em>words.</em>
          </h1>
          <p className="page-lede">
            The words you want to keep close. Revisit their notes, add your own sentence, and move
            them from “saved” to “used.”
          </p>
        </div>
        <div className="saved-count-card">
          <Bookmark size={20} aria-hidden="true" />
          <div>
            <strong>{saved.length}</strong>
            <span>{saved.length === 1 ? 'saved word' : 'saved words'}</span>
          </div>
        </div>
      </header>

      {saved.length === 0 ? (
        <div className="empty-panel saved-empty">
          <div className="empty-icon">
            <Bookmark size={22} aria-hidden="true" />
          </div>
          <h2>No saved words yet.</h2>
          <p>
            Tap the bookmark beside any word in a chapter, or press “Save word” in its notes. It
            will appear here for quick access.
          </p>
          <a className="button button-primary" href="#/chapters">
            Find words to save <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      ) : (
        <>
          <div className="saved-toolbar">
            <div className="search-box">
              <Search size={18} aria-hidden="true" />
              <label className="sr-only" htmlFor="saved-search">
                Search saved words
              </label>
              <input
                id="saved-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your saved words..."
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
            <p className="results-meta-inline" aria-live="polite">
              {trimmed
                ? `${filtered.length} of ${saved.length} match`
                : `${saved.length} ${saved.length === 1 ? 'word' : 'words'} in your notebook`}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-panel">
              <h2>No saved words match “{query.trim()}”.</h2>
              <button type="button" className="button button-secondary" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          ) : (
            <div className="saved-list">
              {filtered.map((word) => {
                const progress = progressFor(word.id);
                return (
                  <article className="saved-card" key={word.id}>
                    <button
                      type="button"
                      className="saved-main"
                      onClick={() => onOpenWord(word.id)}
                      aria-label={`Open notes for ${word.word}`}
                    >
                      <span className="saved-card-meta">
                        Chapter {word.chapter} <span aria-hidden="true">·</span>{' '}
                        {word.partOfSpeech}
                      </span>
                      <span className="saved-card-title">
                        <strong>{word.word}</strong>
                        <span className="saved-pron">
                          {word.ipa} <span aria-hidden="true">·</span> {word.say}
                        </span>
                      </span>
                      <span className="saved-meaning">{word.meaning}</span>
                      {progress.note.trim() && (
                        <span className="saved-note">
                          <em>Your sentence:</em> {progress.note}
                        </span>
                      )}
                    </button>
                    <div className="saved-card-side">
                      <span className={`status-dot status-${progress.status}`}>
                        {STATUS_LABEL[progress.status]}
                      </span>
                      <div className="saved-card-actions">
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => onOpenWord(word.id)}
                        >
                          Open notes <ArrowUpRight size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="saved-remove"
                          onClick={() => toggleBookmark(word.id)}
                          aria-label={`Remove ${word.word} from saved words`}
                          title="Remove from saved words"
                        >
                          <BookmarkCheck size={18} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
