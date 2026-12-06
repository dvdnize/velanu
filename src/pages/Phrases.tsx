import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSyncExternalStore } from 'react';
import { PlayButton } from '../components/PlayButton';
import { content } from '../data/content';
import { getAudioSnap, playSequence, sameList, stopAll, subscribeAudio } from '../lib/audio';
import type { Phrase } from '../types';

type Tab = 'phrase' | 'number' | 'story';

function readTab(value: string | null): Tab {
  if (value === 'number' || value === 'numbers') return 'number';
  if (value === 'story') return 'story';
  return 'phrase';
}

export function Phrases() {
  const [params, setParams] = useSearchParams();
  const tab = readTab(params.get('tab'));
  const snap = useSyncExternalStore(subscribeAudio, getAudioSnap, getAudioSnap);
  const items = content.phrases.filter((phrase) => phrase.type === tab);
  const story = content.phrases.filter((phrase) => phrase.type === 'story');
  const storySrcs = story.map((line) => line.audio);
  const storyPlaying = sameList(snap.sequence, storySrcs);

  useEffect(() => {
    if (!storyPlaying || snap.index < 0) return;
    document.getElementById(`story-${snap.index}`)?.scrollIntoView({ block: 'nearest' });
  }, [storyPlaying, snap.index]);

  function choose(next: Tab) {
    if (next === 'phrase') setParams({}, { replace: true });
    else setParams({ tab: next === 'number' ? 'numbers' : 'story' }, { replace: true });
  }

  return (
    <div className="page">
      <h1>{tab === 'story' ? content.storyTitle : tab === 'number' ? 'Numbers' : 'Phrases'}</h1>
      <p className="lede tight">
        {tab === 'story'
          ? content.storyEnglish
          : tab === 'number'
            ? 'Numbers follow the noun. Tens are built as “two tens”, then and.'
            : 'Everyday lines from the phrase list. Tap the speaker to hear each one.'}
      </p>
      <div className="tabs" role="tablist" aria-label="Phrase sections">
        {(
          [
            ['phrase', 'Sayings'],
            ['number', 'Numbers'],
            ['story', 'Story'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'tabbtn on' : 'tabbtn'}
            onClick={() => choose(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'story' && (
        <button
          type="button"
          className="play-all"
          onClick={() => (storyPlaying ? stopAll() : playSequence(storySrcs))}
        >
          {storyPlaying ? 'Stop the story' : 'Play the whole story'}
        </button>
      )}
      {snap.error && <p className="note">That recording did not play. Try the speaker again.</p>}

      <ul className={tab === 'number' ? 'numlist' : 'phraselist'}>
        {items.map((item, index) => (
          <PhraseRow
            key={item.audio}
            item={item}
            index={index}
            active={tab === 'story' && storyPlaying && snap.index === index}
          />
        ))}
      </ul>
    </div>
  );
}

function PhraseRow({ item, index, active }: { item: Phrase; index: number; active: boolean }) {
  return (
    <li id={item.type === 'story' ? `story-${index}` : undefined} className={active ? 'phrase on' : 'phrase'}>
      <div className="phrase-copy">
        {item.type === 'number' && <span className="digit">{item.english}</span>}
        <span className="vword">{item.velanu}</span>
        {item.type !== 'number' && <span className="english">{item.english}</span>}
      </div>
      <PlayButton src={item.audio} label={item.velanu} />
    </li>
  );
}
