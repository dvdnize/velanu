import { useEffect, useState, useSyncExternalStore } from 'react';
import { PlayButton } from '../components/PlayButton';
import { content } from '../data/content';
import { stopAll } from '../lib/audio';
import { getCards, setCard, subscribeCards } from '../lib/storage';
import { shuffle } from '../lib/text';
import type { CardMark, Word } from '../types';

type Direction = 'velanu' | 'english';

function poolFor(category: string): Word[] {
  return content.words.filter((word) => category === 'All' || word.category === category);
}

export function Flashcards() {
  const marks = useSyncExternalStore(subscribeCards, getCards, getCards);
  const [category, setCategory] = useState('All');
  const [direction, setDirection] = useState<Direction>('velanu');
  const [queue, setQueue] = useState<Word[]>([]);
  const [pos, setPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    const current = getCards();
    const pool = poolFor(category);
    const fresh = pool.filter((word) => current[word.word] !== 'known');
    setQueue(shuffle(fresh));
    setPos(0);
    setRevealed(false);
    setReviewing(false);
    stopAll();
  }, [category]);

  const pool = poolFor(category);
  const knownCount = pool.filter((word) => marks[word.word] === 'known').length;
  const card = queue[pos];
  const finished = queue.length === 0 || pos >= queue.length;

  function reviewAll() {
    setQueue(shuffle(pool));
    setPos(0);
    setRevealed(false);
    setReviewing(true);
    stopAll();
  }

  function grade(mark: CardMark) {
    if (!card) return;
    setCard(card.word, mark);
    stopAll();
    setRevealed(false);
    if (mark === 'known') {
      setPos((current) => current + 1);
      return;
    }
    if (pos >= queue.length - 1) return;
    setQueue((current) => {
      const moving = current[pos];
      if (!moving) return current;
      return [...current.slice(0, pos), ...current.slice(pos + 1), moving];
    });
  }

  return (
    <div className="page">
      <h1>Flashcards</h1>
      <p className="lede tight">
        {knownCount} of {pool.length} marked known
        {category !== 'All' ? ` in ${category}` : ''}.
      </p>
      <div className="filters">
        <label>
          <span className="sr">Category</span>
          <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>All</option>
            {content.categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <div className="segmented" role="group" aria-label="Card direction">
          <button
            type="button"
            className={direction === 'velanu' ? 'on' : ''}
            onClick={() => {
              setDirection('velanu');
              setRevealed(false);
            }}
          >
            Velanu → English
          </button>
          <button
            type="button"
            className={direction === 'english' ? 'on' : ''}
            onClick={() => {
              setDirection('english');
              setRevealed(false);
            }}
          >
            English → Velanu
          </button>
        </div>
      </div>

      {finished ? (
        <div className="done">
          <h2>{reviewing ? 'Review finished' : 'You know this set'}</h2>
          <p>
            {knownCount === pool.length
              ? 'Every card in this set is marked known.'
              : 'Nothing left in the still-learning pile.'}
          </p>
          <button type="button" className="primary" onClick={reviewAll}>
            Review all {pool.length}
          </button>
        </div>
      ) : (
        <>
          <p className="countline">
            <span>
              Card {pos + 1} of {queue.length}
            </span>
          </p>
          <div className="fcard">
            <div
              className="fcard-hit"
              role="button"
              tabIndex={0}
              onClick={() => setRevealed(true)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setRevealed(true);
                }
              }}
            >
              <p className="eyebrow">{revealed ? 'Answer' : 'Tap to reveal'}</p>
              {!revealed && direction === 'velanu' && <p className="hero-word">{card.word}</p>}
              {!revealed && direction === 'english' && <p className="hero-word english-front">{card.english}</p>}
              {revealed && (
                <>
                  <p className="hero-word">{direction === 'velanu' ? card.english : card.word}</p>
                  <p className="respell">{card.respelling}</p>
                  <p className="ipa">{card.ipa}</p>
                  <p className="hero-en">{direction === 'velanu' ? card.word : card.english}</p>
                </>
              )}
            </div>
            {(direction === 'velanu' || revealed) && (
              <div className="hero-row center-row">
                <PlayButton src={card.audio} label={card.word} />
              </div>
            )}
          </div>
          {revealed ? (
            <div className="grade">
              <button type="button" className="ghost" onClick={() => grade('learning')}>
                Still learning
              </button>
              <button type="button" className="primary" onClick={() => grade('known')}>
                I know this
              </button>
            </div>
          ) : (
            <p className="fineprint center">Hear it with the speaker. The mark is saved on this phone.</p>
          )}
        </>
      )}
    </div>
  );
}
