export type Word = {
  word: string;
  ipa: string;
  respelling: string;
  english: string;
  pos: string;
  category: string;
  audio: string;
};

export type PhraseType = 'phrase' | 'number' | 'story';

export type Phrase = {
  type: PhraseType;
  velanu: string;
  english: string;
  audio: string;
};

export type GrammarSection = {
  id: string;
  number: number;
  title: string;
  markdown: string;
};

export type Content = {
  words: Word[];
  phrases: Phrase[];
  categories: string[];
  partsOfSpeech: string[];
  grammarIntro: string;
  grammar: GrammarSection[];
  storyTitle: string;
  storyEnglish: string;
};

export type CardMark = 'known' | 'learning';

export type QuizMode = 'meaning' | 'listen' | 'sentence';

export type QuizResult = {
  id: string;
  mode: QuizMode;
  correct: number;
  total: number;
  at: string;
};
