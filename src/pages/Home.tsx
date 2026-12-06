import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { content } from '../data/content';
import { dailyWord } from '../lib/daily';
import { getCards, getQuizzes, resetProgress, subscribeCards, subscribeQuizzes } from '../lib/storage';
import { PlayButton } from '../components/PlayButton';

const word = dailyWord(content.words);

export function Home() {
  const cards = useSyncExternalStore(subscribeCards, getCards, getCards);
  const quizzes = useSyncExternalStore(subscribeQuizzes, getQuizzes, getQuizzes);
  const known = Object.values(cards).filter((mark) => mark === 'known').length;
  const learning = Object.values(cards).filter((mark) => mark === 'learning').length;
  const last = quizzes[0];
  const today = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="page">
      <p className="greet">
        <span className="vword greet-word">Mbelo</span>
        <span>Hello, Devido</span>
      </p>
      <h1>Learn Velanu</h1>
      <p className="lede">
        African, Japanese, and English at once. Made for David Nizeyimana. Every recording stays on
        the phone, so it still works with the network off.
      </p>

      <article className="hero">
        <p className="eyebrow">{today} · daily word</p>
        <h2 className="hero-word">{word.word}</h2>
        <p className="respell light">{word.respelling}</p>
        <p className="ipa light">{word.ipa}</p>
        <p className="hero-en">{word.english}</p>
        <div className="hero-row">
          <PlayButton src={word.audio} label={word.word} tone="ochre" />
          <Link className="hero-link" to={`/dictionary?w=${encodeURIComponent(word.word)}`}>
            Open in the dictionary
          </Link>
        </div>
      </article>

      <section className="stats" aria-label="Your progress">
        <div>
          <b>{known}</b>
          <span>known</span>
        </div>
        <div>
          <b>{learning}</b>
          <span>learning</span>
        </div>
        <div>
          <b>{last ? `${last.correct}/${last.total}` : '—'}</b>
          <span>last quiz</span>
        </div>
      </section>

      <div className="navgrid">
        <Link className="navcard" to="/dictionary">
          <span className="kicker">Words</span>
          <strong>Dictionary</strong>
          <small>{content.words.length} entries, with sound</small>
        </Link>
        <Link className="navcard" to="/phrases">
          <span className="kicker">Talk</span>
          <strong>Phrases</strong>
          <small>Greetings and numbers</small>
        </Link>
        <Link className="navcard" to="/phrases?tab=story">
          <span className="kicker">Story</span>
          <strong>{content.storyTitle}</strong>
          <small>{content.storyEnglish}</small>
        </Link>
        <Link className="navcard" to="/grammar">
          <span className="kicker">Sounds</span>
          <strong>Grammar</strong>
          <small>Classes, particles, verbs</small>
        </Link>
      </div>

      <p className="fineprint">
        Progress stays on this phone.
        {(known > 0 || learning > 0 || quizzes.length > 0) && (
          <>
            {' '}
            <button
              type="button"
              className="linkish"
              onClick={() => {
                if (window.confirm('Clear saved cards and quiz scores on this phone?')) resetProgress();
              }}
            >
              Reset saved progress
            </button>
          </>
        )}
      </p>
    </div>
  );
}
