export type AudioSnap = {
  src: string | null;
  sequence: string[] | null;
  index: number;
  error: boolean;
};

type Listener = () => void;

const listeners = new Set<Listener>();
let seqToken = 0;
let audio: HTMLAudioElement | null = null;
let snap: AudioSnap = { src: null, sequence: null, index: -1, error: false };

function emit() {
  for (const listener of listeners) listener();
}

function setSnap(next: AudioSnap) {
  snap = next;
  emit();
}

export function subscribeAudio(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAudioSnap() {
  return snap;
}

export function stopAll() {
  seqToken += 1;
  if (audio) {
    audio.pause();
    audio.src = '';
    audio = null;
  }
  setSnap({ src: null, sequence: null, index: -1, error: false });
}

function attach(src: string, token: number): Promise<boolean> {
  if (audio) {
    audio.pause();
    audio.src = '';
  }
  const element = new Audio(src);
  element.preload = 'auto';
  audio = element;
  return new Promise((resolve) => {
    element.onended = () => resolve(token === seqToken);
    element.onerror = () => resolve(false);
    void element.play().catch(() => resolve(false));
  });
}

export function play(src: string) {
  if (snap.src === src && audio && !audio.paused && !snap.sequence) {
    stopAll();
    return;
  }
  const token = ++seqToken;
  setSnap({ src, sequence: null, index: -1, error: false });
  void attach(src, token).then((ok) => {
    if (token !== seqToken) return;
    if (!ok) {
      setSnap({ src: null, sequence: null, index: -1, error: true });
      return;
    }
    if (audio?.ended) {
      setSnap({ src: null, sequence: null, index: -1, error: false });
    }
  });
}

export function playSequence(srcs: readonly string[]) {
  const list = srcs.slice();
  if (list.length === 0) return;
  const token = ++seqToken;
  if (audio) {
    audio.pause();
  }
  setSnap({ src: list[0], sequence: list, index: 0, error: false });
  void (async () => {
    for (let index = 0; index < list.length; index++) {
      if (token !== seqToken) return;
      setSnap({ src: list[index], sequence: list, index, error: false });
      const ok = await attach(list[index], token);
      if (token !== seqToken) return;
      if (!ok) {
        setSnap({ src: null, sequence: null, index: -1, error: true });
        return;
      }
    }
    if (token === seqToken) {
      setSnap({ src: null, sequence: null, index: -1, error: false });
    }
  })();
}

export function sameList(left: readonly string[] | null, right: readonly string[]): boolean {
  return !!left && left.length === right.length && left.every((item, index) => item === right[index]);
}
