import { useSyncExternalStore } from 'react';
import { getAudioSnap, play, stopAll, subscribeAudio } from '../lib/audio';
import { IconPause, IconSpeaker } from './icons';

type PlayButtonProps = {
  src: string;
  label: string;
  tone?: 'paper' | 'ochre' | 'indigo';
};

export function PlayButton({ src, label, tone = 'indigo' }: PlayButtonProps) {
  const snap = useSyncExternalStore(subscribeAudio, getAudioSnap, getAudioSnap);
  const playing = snap.src === src && !snap.error;
  return (
    <button
      type="button"
      className={`play play-${tone}${playing ? ' on' : ''}`}
      aria-label={playing ? `Stop ${label}` : `Play ${label}`}
      onClick={(event) => {
        event.stopPropagation();
        if (playing) stopAll();
        else play(src);
      }}
    >
      {playing ? <IconPause /> : <IconSpeaker />}
    </button>
  );
}
