import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { wordMap, type FlatWord } from '../data';
import { useProgress } from '../lib/progress';
import {
  buildQuiz,
  QUIZ_KIND_LABEL,
  type QuizQuestion,
} from '../lib/quiz';
import { pluralize, scrollToTop } from '../lib/format';

interface QuizRunnerProps {
  title: string;
  words: FlatWord[];
  chapter: number | null;
  backHref: string;
  backLabel: string;
  onOpenWord: (id: string) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizRunner({
  title,
  words,
  chapter,
  backHref,
  backLabel,
  onOpenWord,
}: QuizRunnerProps) {
  const { recordAnswer, recordAttempt } = useProgress();
  const initialCount = Math.min(10, words.length);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuiz(words, initialCount));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [phase, setPhase] = useState<'quiz' | 'results'>('quiz');
  const shellRef = useRef<HTMLElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const quizStarted = useRef(false);

  useEffect(() => {
    if (phase !== 'quiz') return;
    if (selected !== null) {
      const frame = window.requestAnimationFrame(() => {
        feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    if (quizStarted.current) {
      const frame = window.requestAnimationFrame(() => {
        shellRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    quizStarted.current = true;
  }, [selected, index, phase, questions]);

  const current = questions[index];
  const currentWord = current ? wordMap.get(current.wordId) : undefined;
  const correctSoFar = useMemo(
    () => Object.values(answers).filter(Boolean).length,
    [answers],
  );

  if (questions.length === 0) {
    return (
      <div className="empty-panel">
        <p>There are no words in this practice set yet.</p>
        <a className="button button-secondary" href={backHref}>
          <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
        </a>
      </div>
    );
  }

  const score = questions.filter((question) => answers[question.id]).length;
  const percent = Math.round((score / questions.length) * 100);
  const missedWords = questions
    .filter((question) => !answers[question.id])
    .map((question) => wordMap.get(question.wordId))
    .filter((word): word is FlatWord => Boolean(word));

  const finish = (finalAnswers: Record<string, boolean>) => {
    const finalScore = questions.filter((question) => finalAnswers[question.id]).length;
    setPhase('results');
    recordAttempt({
      label: title,
      chapter,
      correct: finalScore,
      total: questions.length,
    });
    scrollToTop();
  };

  const chooseOption = (option: string) => {
    if (selected !== null || !current) return;
    setSelected(option);
    const correct = option === current.answer;
    setAnswers((previous) => ({ ...previous, [current.id]: correct }));
    recordAnswer(current.wordId, correct);
  };

  const goNext = () => {
    if (selected === null) return;
    if (index < questions.length - 1) {
      setIndex((value) => value + 1);
      setSelected(null);
    } else {
      finish(answers);
    }
  };

  const restartWith = (wordSet: FlatWord[]) => {
    const count = Math.min(10, wordSet.length);
    setQuestions(buildQuiz(wordSet, count));
    setIndex(0);
    setSelected(null);
    setAnswers({});
    setPhase('quiz');
    scrollToTop();
  };

  if (phase === 'results') {
    const heading =
      score === questions.length
        ? 'A perfect round.'
        : percent >= 80
          ? 'Strong work.'
          : percent >= 60
            ? 'Good progress.'
            : 'A little more practice will help.';
    const note =
      score === questions.length
        ? 'You matched every word correctly. These words are settling in.'
        : percent >= 80
          ? 'You have a firm grip on most of these. Patch the gaps and move on.'
          : percent >= 60
            ? 'The basics are there. Review the misses while they are fresh.'
            : 'Mistakes are useful data. Practice the missed words, then try again.';

    return (
      <section className="quiz-results" aria-labelledby="quiz-results-title">
        <div className="results-card">
          <div className="results-top">
            <div>
              <p className="eyebrow">Round complete</p>
              <h2 id="quiz-results-title">{heading}</h2>
              <p className="results-note">{note}</p>
            </div>
            <ProgressRing percent={percent} size={124} stroke={8} tone="dark" label={`${percent}% correct`} />
          </div>
          <div className="results-stats">
            <div>
              <strong>
                {score} / {questions.length}
              </strong>
              <span>Correct answers</span>
            </div>
            <div>
              <strong>{Math.round((correctSoFar / questions.length) * 100)}%</strong>
              <span>This round</span>
            </div>
            <div>
              <strong>{pluralize(missedWords.length, 'word')}</strong>
              <span>To revisit</span>
            </div>
          </div>
        </div>

        {missedWords.length > 0 ? (
          <div className="missed-section">
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">Worth another look</p>
                <h3>Words to revisit</h3>
              </div>
            </div>
            <div className="missed-list">
              {missedWords.map((word) => (
                <button
                  type="button"
                  className="missed-word"
                  key={word.id}
                  onClick={() => onOpenWord(word.id)}
                >
                  <span className="missed-word-main">
                    <strong>{word.word}</strong>
                    <span>
                      {word.partOfSpeech} · {word.ipa}
                    </span>
                    <p>{word.meaning}</p>
                  </span>
                  <span className="missed-word-action">
                    Open notes <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="perfect-note">
            <Trophy size={20} aria-hidden="true" />
            <p>
              Nothing to revisit from this round. Head back to the chapter or try a mixed review
              to keep the words active.
            </p>
          </div>
        )}

        <div className="results-actions">
          {missedWords.length > 0 && (
            <button
              type="button"
              className="button button-primary"
              onClick={() => restartWith(missedWords)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Practice missed words
            </button>
          )}
          <button
            type="button"
            className="button button-secondary"
            onClick={() => restartWith(words)}
          >
            <Sparkles size={16} aria-hidden="true" />
            {missedWords.length > 0 ? 'New round' : 'Try another round'}
          </button>
          <a className="button button-ghost" href={backHref}>
            <ArrowLeft size={16} aria-hidden="true" />
            {backLabel}
          </a>
        </div>
      </section>
    );
  }

  if (!current || !currentWord) return null;

  const answered = selected !== null;
  const isCorrect = selected === current.answer;
  const progressPercent = ((index + (answered ? 1 : 0)) / questions.length) * 100;
  const feedbackExample =
    current.kind === 'cloze' ? currentWord.examples[1] : currentWord.examples[0];

  return (
    <section className="quiz-shell" aria-labelledby="quiz-question" ref={shellRef}>
      <div className="quiz-top">
        <div className="quiz-top-left">
          <span className="eyebrow">{title}</span>
          <span className="quiz-counter">
            Question {index + 1} of {questions.length}
          </span>
        </div>
        <div className="quiz-top-right">
          <span className="quiz-score">
            <CheckCircle2 size={15} aria-hidden="true" /> {correctSoFar} correct
          </span>
          <a className="quiz-exit" href={backHref} aria-label={`Exit quiz and return to ${backLabel}`}>
            <X size={16} aria-hidden="true" /> Exit
          </a>
        </div>
      </div>
      <div
        className="quiz-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + (answered ? 1 : 0)}
        aria-label="Quiz progress"
      >
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="quiz-body">
        <div className="quiz-meta">
          <span className="kind-chip">{QUIZ_KIND_LABEL[current.kind]}</span>
          {current.kind === 'cloze' && (
            <span className="quiz-tip">Read the whole sentence before you choose.</span>
          )}
        </div>

        <h2 id="quiz-question" className="quiz-instruction">
          {current.instruction}
        </h2>

        {current.kind === 'meaning' && (
          <p className="quiz-word" lang="en">
            {current.stem}
          </p>
        )}
        {current.kind === 'word' && <p className="quiz-definition">{current.stem}</p>}
        {current.kind === 'cloze' && <p className="quiz-cloze">{current.stem}</p>}

        <div
          className={`quiz-options ${current.kind === 'meaning' ? 'is-long' : ''}`}
          role="group"
          aria-label="Answer choices"
        >
          {current.options.map((option, optionIndex) => {
            const optionCorrect = answered && option === current.answer;
            const optionWrong = answered && option === selected && option !== current.answer;
            const optionDim = answered && !optionCorrect && !optionWrong;
            return (
              <button
                key={option}
                type="button"
                className={`quiz-option ${optionCorrect ? 'is-correct' : ''} ${
                  optionWrong ? 'is-wrong' : ''
                } ${optionDim ? 'is-dim' : ''}`}
                disabled={answered}
                onClick={() => chooseOption(option)}
              >
                <span className="option-letter">{LETTERS[optionIndex]}</span>
                <span className="option-text">{option}</span>
                <span className="option-mark" aria-hidden="true">
                  {optionCorrect && <Check size={18} />}
                  {optionWrong && <X size={18} />}
                </span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`}
            role="status"
            aria-live="polite"
            ref={feedbackRef}
          >
            <div className="feedback-icon" aria-hidden="true">
              {isCorrect ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
            </div>
            <div className="feedback-body">
              <p className="feedback-title">
                {isCorrect ? 'Correct.' : 'Not quite.'}{' '}
                <span>
                  <strong>{currentWord.word}</strong> · {currentWord.partOfSpeech}
                </span>
              </p>
              <p className="feedback-meaning">{currentWord.meaning}</p>
              <p className="feedback-example">“{feedbackExample}”</p>
            </div>
            <button type="button" className="button button-primary feedback-next" onClick={goNext}>
              {index === questions.length - 1 ? 'See results' : 'Next question'}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
