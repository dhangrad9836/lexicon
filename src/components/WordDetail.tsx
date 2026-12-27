import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Circle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { wordMap } from '../data';
import { useProgress, type WordStatus } from '../lib/progress';
import { escapeRegExp, speakWord } from '../lib/format';

interface WordDetailProps {
  wordId: string | null;
  onClose: () => void;
  onOpenChapter?: (chapter: number) => void;
}

const STATUS_OPTIONS: { value: WordStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'learning', label: 'Learning' },
  { value: 'mastered', label: 'Mastered' },
];

function HighlightedSentence({ sentence, word }: { sentence: string; word: string }) {
  const pattern = new RegExp(`(\\b${escapeRegExp(word)}\\b)`, 'gi');
  const parts = sentence.split(pattern);
  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === word.toLowerCase() ? (
          <mark key={`${part}-${index}`}>{part}</mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  );
}

function WordDetailBody({
  wordId,
  onClose,
  onOpenChapter,
}: {
  wordId: string;
  onClose: () => void;
  onOpenChapter?: (chapter: number) => void;
}) {
  const word = wordMap.get(wordId);
  const { progressFor, setStatus, toggleBookmark, saveNote } = useProgress();
  const progress = progressFor(wordId);
  const [note, setNote] = useState(progress.note);
  const [noteSaved, setNoteSaved] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  if (!word) return null;

  const handleNoteChange = (value: string) => {
    setNote(value);
    saveNote(word.id, value);
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1400);
  };

  let body: ReactNode;
  body = (
    <>
      <div className="drawer-top">
        <div className="drawer-crumb">
          {onOpenChapter ? (
            <button
              type="button"
              className="crumb-link"
              onClick={() => {
                onClose();
                onOpenChapter(word.chapter);
              }}
            >
              Chapter {word.chapter}
            </button>
          ) : (
            <span>Chapter {word.chapter}</span>
          )}
          <span aria-hidden="true">/</span>
          <span>{word.partOfSpeech}</span>
        </div>
        <div className="drawer-top-actions">
          <button
            type="button"
            className={`save-button ${progress.bookmarked ? 'is-saved' : ''}`}
            onClick={() => toggleBookmark(word.id)}
            aria-pressed={progress.bookmarked}
          >
            {progress.bookmarked ? (
              <BookmarkCheck size={16} aria-hidden="true" />
            ) : (
              <Bookmark size={16} aria-hidden="true" />
            )}
            {progress.bookmarked ? 'Saved' : 'Save word'}
          </button>
          <button
            type="button"
            ref={closeRef}
            className="icon-button"
            onClick={onClose}
            aria-label="Close word details"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="drawer-scroll">
        <div className="drawer-title-row">
          <div>
            <h2 id="word-detail-title" className="drawer-word">
              {word.word}
            </h2>
            <div className="drawer-pronunciation">
              <span className="ipa">{word.ipa}</span>
              <span className="pron-dot" aria-hidden="true">
                ·
              </span>
              <span className="say">{word.say}</span>
            </div>
          </div>
          <button
            type="button"
            className="listen-button"
            onClick={() => speakWord(word.word)}
            aria-label={`Hear the pronunciation of ${word.word}`}
          >
            <Volume2 size={17} aria-hidden="true" />
            Hear it
          </button>
        </div>

        <div className="mastery-row">
          <span className="mastery-label">I know this word</span>
          <div className="mastery-control" role="group" aria-label="Set your mastery level">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`mastery-option ${progress.status === option.value ? 'is-active' : ''}`}
                aria-pressed={progress.status === option.value}
                onClick={() => setStatus(word.id, option.value)}
              >
                {progress.status === option.value && <Check size={13} aria-hidden="true" />}
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <section className="drawer-section">
          <p className="section-label">What it means</p>
          <p className="meaning-large">{word.meaning}</p>
        </section>

        <section className="usage-card">
          <p className="section-label">
            <Sparkles size={14} aria-hidden="true" />
            How to use it &amp; remember it
          </p>
          <p>{word.usage}</p>
        </section>

        <section className="drawer-section">
          <p className="section-label">In everyday life</p>
          <ul className="example-list">
            {word.examples.map((example, index) => (
              <li key={example}>
                <span className="example-number">{index + 1}</span>
                <p>
                  <HighlightedSentence sentence={example} word={word.word} />
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div className="drawer-pairs">
          <section className="drawer-section">
            <p className="section-label">Synonyms</p>
            <div className="chip-row">
              {word.synonyms.map((synonym) => (
                <span className="word-chip chip-synonym" key={synonym}>
                  {synonym}
                </span>
              ))}
            </div>
          </section>
          <section className="drawer-section">
            <p className="section-label">Antonyms</p>
            <div className="chip-row">
              {word.antonyms.map((antonym) => (
                <span className="word-chip chip-antonym" key={antonym}>
                  {antonym}
                </span>
              ))}
            </div>
          </section>
        </div>

        <section className="drawer-section forms-section">
          <p className="section-label">Word family</p>
          <p>{word.forms || 'No common related forms.'}</p>
        </section>

        <section className="your-turn-card">
          <p className="section-label">
            <Circle size={9} fill="currentColor" aria-hidden="true" />
            Your turn
          </p>
          <p className="turn-prompt">{word.prompt}</p>
          <label className="sr-only" htmlFor={`note-${word.id}`}>
            Write your own sentence using {word.word}
          </label>
          <textarea
            id={`note-${word.id}`}
            className="note-area"
            value={note}
            onChange={(event) => handleNoteChange(event.target.value)}
            placeholder={`Write your own sentence with "${word.word}"...`}
            rows={3}
          />
          <div className="note-foot">
            <span>Your sentence stays on this device.</span>
            <span className={`note-saved ${noteSaved ? 'is-visible' : ''}`}>
              <Check size={13} aria-hidden="true" /> Saved
            </span>
          </div>
        </section>
      </div>
    </>
  );

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="word-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="word-detail-title"
        ref={panelRef}
      >
        {body}
      </aside>
    </div>
  );
}

export function WordDetail({ wordId, onClose, onOpenChapter }: WordDetailProps) {
  if (!wordId) return null;
  return (
    <WordDetailBody
      key={wordId}
      wordId={wordId}
      onClose={onClose}
      onOpenChapter={onOpenChapter}
    />
  );
}
