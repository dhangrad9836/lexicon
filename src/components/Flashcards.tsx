import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { FlatWord } from '../data';
import { useProgress, type WordStatus } from '../lib/progress';
import { speakWord, twoDigits } from '../lib/format';

interface FlashcardsProps {
  words: FlatWord[];
  chapterNumber: number;
  onOpenWord: (id: string) => void;
}

export function Flashcards({ words, chapterNumber, onOpenWord }: FlashcardsProps) {
  const { progressFor, setStatus } = useProgress();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [finished, setFinished] = useState(false);

  const word = words[index];
  const progress = progressFor(word.id);

  const goTo = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= words.length) return;
    setIndex(nextIndex);
    setFlipped(false);
  };

  const rate = (status: WordStatus) => {
    setStatus(word.id, status);
    if (index === words.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setFlipped(false);
  };

  const restart = () => {
    setIndex(0);
    setFlipped(false);
    setFinished(false);
  };

  if (finished) {
    return (
      <section className="flash-finish">
        <div className="finish-mark" aria-hidden="true">
          <Sparkles size={26} />
        </div>
        <p className="eyebrow">Set complete</p>
        <h2>You reviewed all ten words.</h2>
        <p>
          Self-testing works best when it feels a little hard. Now check which words stayed with
          you in the chapter quiz.
        </p>
        <div className="finish-actions">
          <a className="button button-primary" href={`#/chapter/${chapterNumber}/quiz`}>
            Take the chapter quiz <ArrowRight size={16} aria-hidden="true" />
          </a>
          <button type="button" className="button button-secondary" onClick={restart}>
            <RotateCcw size={16} aria-hidden="true" /> Review the cards again
          </button>
          <a className="button button-ghost" href={`#/chapter/${chapterNumber}`}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to word list
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="flash-shell" aria-label="Flashcards">
      <div className="flash-top">
        <div className="flash-top-copy">
          <span className="eyebrow">Flashcards</span>
          <span className="flash-count">
            Card {index + 1} of {words.length}
          </span>
        </div>
        <div className="flash-dots" role="group" aria-label="Cards in this chapter">
          {words.map((item, dotIndex) => {
            const status = progressFor(item.id).status;
            return (
              <button
                key={item.id}
                type="button"
                className={`flash-dot dot-${status} ${dotIndex === index ? 'is-current' : ''}`}
                onClick={() => goTo(dotIndex)}
                aria-label={`Card ${dotIndex + 1}: ${item.word}`}
                aria-current={dotIndex === index ? 'true' : undefined}
              />
            );
          })}
        </div>
      </div>

      <div className="flash-progress">
        <span style={{ width: `${((index + 1) / words.length) * 100}%` }} />
      </div>

      <div className={`flashcard ${flipped ? 'is-flipped' : ''}`} key={`${word.id}-${flipped}`}>
        {!flipped ? (
          <button
            type="button"
            className="flash-front flash-hit"
            onClick={() => setFlipped(true)}
            aria-label={`Reveal the meaning of ${word.word}`}
          >
            <span className="flash-pos">{word.partOfSpeech}</span>
            <span className="flash-kicker">Do you know this word?</span>
            <span className="flash-word">{word.word}</span>
            <span className="flash-pron">
              {word.ipa} <span aria-hidden="true">·</span> {word.say}
            </span>
            <span className="flash-reveal">
              <RotateCcw size={15} aria-hidden="true" /> Tap to reveal the meaning
            </span>
          </button>
        ) : (
          <div className="flash-back">
            <div className="flash-back-top">
              <div>
                <span className="flash-pos">{word.partOfSpeech}</span>
                <h2 className="flash-back-word">{word.word}</h2>
                <p className="flash-back-pron">
                  {word.ipa} <span aria-hidden="true">·</span> {word.say}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => speakWord(word.word)}
                aria-label={`Hear the pronunciation of ${word.word}`}
              >
                <Volume2 size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="flash-back-meaning">
              <p className="section-label">What it means</p>
              <p>{word.meaning}</p>
            </div>

            <div className="flash-back-grid">
              <div>
                <p className="section-label">How to remember it</p>
                <p>{word.usage}</p>
              </div>
              <div>
                <p className="section-label">In a sentence</p>
                <p className="flash-example">“{word.examples[0]}”</p>
              </div>
            </div>

            <div className="flash-back-foot">
              <div className="chip-row">
                {word.synonyms.slice(0, 3).map((synonym) => (
                  <span className="word-chip chip-synonym" key={synonym}>
                    {synonym}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="text-button"
                onClick={() => onOpenWord(word.id)}
              >
                Full notes &amp; practice <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flash-controls">
        <button
          type="button"
          className="flash-arrow"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
        >
          <ArrowLeft size={17} aria-hidden="true" /> Previous
        </button>
        <button
          type="button"
          className="button button-secondary flash-flip-button"
          onClick={() => setFlipped((value) => !value)}
        >
          {flipped ? 'Show the word' : 'Reveal meaning'}
        </button>
        <button
          type="button"
          className="flash-arrow"
          onClick={() => goTo(index + 1)}
          disabled={index === words.length - 1}
        >
          Next <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>

      {flipped ? (
        <div className="flash-rate">
          <p>
            How did that feel?{' '}
            <span>
              Current status: {progress.status === 'new' ? 'not rated yet' : progress.status}.
            </span>
          </p>
          <div className="flash-rate-actions">
            <button
              type="button"
              className="button button-rate-learning"
              onClick={() => rate('learning')}
            >
              <RotateCcw size={16} aria-hidden="true" /> Still learning
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={() => rate('mastered')}
            >
              <Check size={17} aria-hidden="true" /> Got it
            </button>
          </div>
        </div>
      ) : (
        <p className="flash-footnote">
          Card {twoDigits(index + 1)} · Try saying the meaning out loud before you flip.
        </p>
      )}
    </section>
  );
}
