import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PlayButton } from '../components/PlayButton';
import { content } from '../data/content';
import type { Word } from '../types';

function norm(value: string): string {
  return value.toLowerCase();
}

export function Dictionary() {
  const [params] = useSearchParams();
  const linked = params.get('w') ?? '';
  const [query, setQuery] = useState(linked);
  const [category, setCategory] = useState('All');
  const [pos, setPos] = useState('All');
  const [open, setOpen] = useState<string | null>(linked || null);
  const [sort, setSort] = useState<'velanu' | 'english'>('velanu');

  const results = useMemo(() => {
    const needle = norm(query.trim());
    const filtered = content.words.filter((word) => {
      if (category !== 'All' && word.category !== category) return false;
      if (pos !== 'All' && word.pos !== pos) return false;
      if (!needle) return true;
      return (
        norm(word.word).includes(needle) ||
        norm(word.english).includes(needle) ||
        norm(word.respelling).includes(needle) ||
        norm(word.ipa).includes(needle)
      );
    });
    filtered.sort((a, b) =>
      sort === 'english' ? a.english.localeCompare(b.english) : a.word.localeCompare(b.word),
    );
    return filtered;
  }, [query, category, pos, sort]);

  return (
    <div className="page">
      <h1>Dictionary</h1>
      <p className="lede tight">Search in Velanu or English. Filters combine.</p>
      <div className="toolbar">
        <label className="search">
          <span className="sr">Search Velanu or English</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lumo, water, MEE…"
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className="clear" onClick={() => setQuery('')} aria-label="Clear search">
              ×
            </button>
          )}
        </label>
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
          <label>
            <span className="sr">Part of speech</span>
            <select className="field" value={pos} onChange={(event) => setPos(event.target.value)}>
              <option>All</option>
              {content.partsOfSpeech.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="countline">
          <span>
            {results.length} {results.length === 1 ? 'word' : 'words'}
          </span>
          <button
            type="button"
            className="linkish"
            onClick={() => setSort((current) => (current === 'velanu' ? 'english' : 'velanu'))}
          >
            Sort by {sort === 'velanu' ? 'English' : 'Velanu'}
          </button>
        </div>
      </div>
      {results.length === 0 ? (
        <p className="empty">Nothing matches. Try a shorter search, or set both filters to All.</p>
      ) : (
        <ul className="wordlist">
          {results.map((word) => (
            <WordRow
              key={word.word}
              word={word}
              open={open === word.word}
              onToggle={() => setOpen((current) => (current === word.word ? null : word.word))}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function WordRow({ word, open, onToggle }: { word: Word; open: boolean; onToggle: () => void }) {
  return (
    <li className={open ? 'word open' : 'word'}>
      <div className="word-main">
        <button type="button" className="word-text" aria-expanded={open} onClick={onToggle}>
          <span className="vword">{word.word}</span>
          <span className="english">{word.english}</span>
        </button>
        <PlayButton src={word.audio} label={word.word} />
      </div>
      {open && (
        <div className="detail">
          <p className="respell">{word.respelling}</p>
          <p className="ipa">{word.ipa}</p>
          <p className="meta">
            <span className="pill">{word.pos}</span>
            <span className="pill quiet">{word.category}</span>
          </p>
        </div>
      )}
    </li>
  );
}
