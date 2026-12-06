import { useRef, useState, useSyncExternalStore } from 'react';
import { PlayButton } from '../components/PlayButton';
import { content } from '../data/content';
import { play } from '../lib/audio';
import { buildQuiz, sentenceIsCorrect, type Question } from '../lib/quiz';
import { getQuizzes, recordQuiz, subscribeQuizzes, uid } from '../lib/storage';
import type { QuizMode } from '../types';

type Miss = { prompt: string; answer: string; audio?: string };

const modes: { id: QuizMode; title: string; copy: string }[] = [
  { id: 'meaning', title: 'Meaning', copy: 'Read a Velanu word and choose the English.' },
  { id: 'listen', title: 'Listen', copy: 'Hear a word and choose what was said.' },
  { id: 'sentence', title: 'Build', copy: 'Put a real phrase back in order.' },
];

export function Quiz() {
  const history = useSyncExternalStore(subscribeQuizzes, getQuizzes, getQuizzes);
  const [mode, setMode] = useState<QuizMode>('meaning');
  const [size, setSize] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [phase, setPhase] = useState<'setup' | 'play' | 'done'>('setup');
  const saved = useRef(false);

  const question = questions[index];
  const answered = question?.mode === 'sentence' ? checked : picked !== null;

  function start() {
    const built = buildQuiz(mode, content.words, content.phrases, size, Date.now() >>> 0);
    setQuestions(built);
    setIndex(0);
    setCorrect(0);
    setMisses([]);
    setPicked(null);
    setPlaced([]);
    setChecked(false);
    setPhase('play');
    saved.current = false;
    if (built[0]?.mode === 'listen') play(built[0].word.audio);
  }

  function rememberMiss(miss: Miss, right: boolean) {
    if (right) setCorrect((count) => count + 1);
    else setMisses((list) => [...list, miss]);
  }

  function next() {
    if (index + 1 >= questions.length) {
      if (!saved.current) {
        saved.current = true;
        recordQuiz({
          id: uid(),
          mode: questions[0]?.mode ?? mode,
          correct,
          total: questions.length,
          at: new Date().toISOString(),
        });
      }
      setPhase('done');
      return;
    }
    const following = questions[index + 1];
    setIndex((current) => current + 1);
    setPicked(null);
    setPlaced([]);
    setChecked(false);
    if (following?.mode === 'listen') play(following.word.audio);
  }

  if (phase === 'setup') {
    return (
      <div className="page">
        <h1>Quiz</h1>
        <p className="lede tight">Three drills. Scores stay on this phone.</p>
        <div className="modelist">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={mode === item.id ? 'mode on' : 'mode'}
              onClick={() => setMode(item.id)}
            >
              <strong>{item.title}</strong>
              <span>{item.copy}</span>
            </button>
          ))}
        </div>
        <div className="segmented" role="group" aria-label="Number of questions">
          {[5, 10].map((count) => (
            <button key={count} type="button" className={size === count ? 'on' : ''} onClick={() => setSize(count)}>
              {count} questions
            </button>
          ))}
        </div>
        <button type="button" className="primary wide" onClick={start}>
          Start
        </button>
        {history.length > 0 && (
          <section className="history">
            <h2>Recent scores</h2>
            <ul>
              {history.slice(0, 6).map((result) => (
                <li key={result.id}>
                  <span>{labelFor(result.mode)}</span>
                  <b>
                    {result.correct}/{result.total}
                  </b>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (phase === 'done') {
    const perfect = correct === questions.length && questions.length > 0;
    const cheer = perfect
      ? content.phrases.find((phrase) => phrase.velanu === 'Gambe!')
      : content.phrases.find((phrase) => phrase.velanu === 'Daizen!');
    return (
      <div className="page">
        <h1>{correct} / {questions.length}</h1>
        {cheer && (
          <p className="lede">
            <span className="vword">{cheer.velanu}</span> {cheer.english}
          </p>
        )}
        {misses.length > 0 && (
          <section className="history">
            <h2>Look again</h2>
            <ul className="review">
              {misses.map((miss) => (
                <li key={`${miss.prompt}-${miss.answer}`}>
                  <div>
                    <span className="vword">{miss.prompt}</span>
                    <span className="english">{miss.answer}</span>
                  </div>
                  {miss.audio && <PlayButton src={miss.audio} label={miss.prompt} />}
                </li>
              ))}
            </ul>
          </section>
        )}
        <button type="button" className="primary wide" onClick={() => setPhase('setup')}>
          Back to quizzes
        </button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="page">
      <p className="countline">
        <span>
          {labelFor(question.mode)} · {index + 1} / {questions.length}
        </span>
        <span>
          {correct} correct
        </span>
      </p>
      {question.mode === 'meaning' && (
        <MeaningView
          question={question}
          picked={picked}
          onPick={(choice) => {
            if (picked) return;
            const right = choice === question.word.english;
            setPicked(choice);
            rememberMiss(
              { prompt: question.word.word, answer: question.word.english, audio: question.word.audio },
              right,
            );
          }}
        />
      )}
      {question.mode === 'listen' && (
        <ListenView
          question={question}
          picked={picked}
          onPick={(choice) => {
            if (picked) return;
            const right = choice === question.word.word;
            setPicked(choice);
            rememberMiss(
              { prompt: question.word.word, answer: question.word.english, audio: question.word.audio },
              right,
            );
          }}
        />
      )}
      {question.mode === 'sentence' && (
        <SentenceView
          question={question}
          placed={placed}
          checked={checked}
          onPlace={(id) => setPlaced((current) => [...current, id])}
          onRemove={(id) => setPlaced((current) => current.filter((item) => item !== id))}
          onCheck={() => {
            if (checked) return;
            const texts = placed.map((id) => question.bank[id]);
            const right = sentenceIsCorrect(question, texts);
            setChecked(true);
            rememberMiss(
              {
                prompt: question.phrase.type === 'number' ? `Say ${question.phrase.english}` : question.phrase.english,
                answer: question.phrase.velanu,
                audio: question.phrase.audio,
              },
              right,
            );
          }}
        />
      )}
      {answered && (
        <button type="button" className="primary wide" onClick={next}>
          {index + 1 === questions.length ? 'See score' : 'Next'}
        </button>
      )}
    </div>
  );
}

function labelFor(mode: QuizMode): string {
  if (mode === 'listen') return 'Listen';
  if (mode === 'sentence') return 'Build';
  return 'Meaning';
}

function MeaningView({
  question,
  picked,
  onPick,
}: {
  question: Extract<Question, { mode: 'meaning' }>;
  picked: string | null;
  onPick: (choice: string) => void;
}) {
  return (
    <div>
      <div className="prompt">
        <p className="hero-word">{question.word.word}</p>
        <p className="respell">{question.word.respelling}</p>
        <PlayButton src={question.word.audio} label={question.word.word} />
      </div>
      <div className="choices">
        {question.choices.map((choice) => {
          const right = choice === question.word.english;
          const state = picked ? (right ? 'right' : picked === choice ? 'wrong' : '') : '';
          return (
            <button key={choice} type="button" className={`choice ${state}`} disabled={picked !== null} onClick={() => onPick(choice)}>
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ListenView({
  question,
  picked,
  onPick,
}: {
  question: Extract<Question, { mode: 'listen' }>;
  picked: string | null;
  onPick: (choice: string) => void;
}) {
  return (
    <div>
      <div className="prompt listen">
        <p className="eyebrow">What did you hear?</p>
        <PlayButton src={question.word.audio} label="the word again" tone="ochre" />
        {picked && <p className="hero-en">{question.word.english}</p>}
      </div>
      <div className="choices">
        {question.choices.map((choice) => {
          const right = choice.word === question.word.word;
          const state = picked ? (right ? 'right' : picked === choice.word ? 'wrong' : '') : '';
          return (
            <button
              key={choice.word}
              type="button"
              className={`choice ${state}`}
              disabled={picked !== null}
              onClick={() => onPick(choice.word)}
            >
              <span className="vword">{choice.word}</span>
              <span className="english">{choice.respelling}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SentenceView({
  question,
  placed,
  checked,
  onPlace,
  onRemove,
  onCheck,
}: {
  question: Extract<Question, { mode: 'sentence' }>;
  placed: number[];
  checked: boolean;
  onPlace: (id: number) => void;
  onRemove: (id: number) => void;
  onCheck: () => void;
}) {
  const chips = question.bank.map((text, id) => ({ id, text }));
  const used = new Set(placed);
  const texts = placed.map((id) => question.bank[id]);
  const right = checked && sentenceIsCorrect(question, texts);
  const prompt =
    question.phrase.type === 'number' ? `Say ${question.phrase.english} in Velanu` : question.phrase.english;
  return (
    <div>
      <div className="prompt">
        <p className="eyebrow">Build this</p>
        <p className="hero-en">{prompt}</p>
      </div>
      <div className="tray" aria-label="Your sentence">
        {placed.length === 0 && <span className="placeholder">Tap the words below</span>}
        {placed.map((id) => (
          <button key={id} type="button" className="chip placed" disabled={checked} onClick={() => onRemove(id)}>
            {question.bank[id]}
          </button>
        ))}
      </div>
      <div className="bank">
        {chips.map((chip) =>
          used.has(chip.id) ? (
            <span key={chip.id} className="chip ghosted">
              {chip.text}
            </span>
          ) : (
            <button key={chip.id} type="button" className="chip" disabled={checked} onClick={() => onPlace(chip.id)}>
              {chip.text}
            </button>
          ),
        )}
      </div>
      {!checked ? (
        <button type="button" className="primary wide" disabled={placed.length !== question.tokens.length} onClick={onCheck}>
          Check
        </button>
      ) : (
        <p className={right ? 'note good' : 'note bad'}>
          {right ? 'That is the phrase.' : 'Not quite.'} <span className="vword">{question.phrase.velanu}</span>
        </p>
      )}
      {checked && <PlayButton src={question.phrase.audio} label={question.phrase.velanu} />}
    </div>
  );
}
