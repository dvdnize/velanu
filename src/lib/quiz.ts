import type { Phrase, QuizMode, Word } from '../types';
import { mulberry32, sameMultiset, shuffle, tokenize } from './text';

export type MeaningQuestion = {
  mode: 'meaning';
  word: Word;
  choices: string[];
};

export type ListenQuestion = {
  mode: 'listen';
  word: Word;
  choices: Word[];
};

export type SentenceQuestion = {
  mode: 'sentence';
  phrase: Phrase;
  tokens: string[];
  bank: string[];
};

export type Question = MeaningQuestion | ListenQuestion | SentenceQuestion;

function takeUnique(
  pool: readonly string[],
  correct: string,
  count: number,
  random: () => number,
): string[] {
  const picked: string[] = [];
  const seen = new Set<string>([correct]);
  for (const candidate of shuffle(pool, random)) {
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    picked.push(candidate);
    if (picked.length === count) break;
  }
  return picked;
}

export function sentencePool(phrases: readonly Phrase[]): Phrase[] {
  return phrases.filter((phrase) => {
    if (phrase.type === 'story') return false;
    const count = tokenize(phrase.velanu).length;
    return count >= 3 && count <= 8;
  });
}

export function buildQuiz(
  mode: QuizMode,
  words: readonly Word[],
  phrases: readonly Phrase[],
  count: number,
  seed: number,
): Question[] {
  const random = mulberry32(seed);
  if (mode === 'sentence') {
    const pool = shuffle(sentencePool(phrases), random).slice(0, count);
    return pool.map((phrase) => {
      const tokens = tokenize(phrase.velanu);
      let bank = shuffle(tokens, random);
      let guard = 0;
      while (bank.join('\u0000') === tokens.join('\u0000') && tokens.length > 1 && guard < 6) {
        bank = shuffle(tokens, random);
        guard += 1;
      }
      return { mode: 'sentence', phrase, tokens, bank };
    });
  }

  const chosen = shuffle(words, random).slice(0, count);
  if (mode === 'meaning') {
    return chosen.map((word) => {
      const inCategory = words
        .filter((item) => item.category === word.category)
        .map((item) => item.english);
      const anywhere = words.map((item) => item.english);
      const distractors = takeUnique([...inCategory, ...anywhere], word.english, 3, random);
      return {
        mode: 'meaning',
        word,
        choices: shuffle([word.english, ...distractors], random),
      };
    });
  }

  return chosen.map((word) => {
    const inCategory = shuffle(
      words.filter((item) => item.category === word.category && item.word !== word.word),
      random,
    );
    const seen = new Set<string>([word.word, ...inCategory.map((item) => item.word)]);
    const elsewhere = shuffle(
      words.filter((item) => !seen.has(item.word)),
      random,
    );
    const distractors = [...inCategory, ...elsewhere].slice(0, 3);
    return {
      mode: 'listen',
      word,
      choices: shuffle([word, ...distractors], random),
    };
  });
}

export function sentenceIsCorrect(question: SentenceQuestion, placed: readonly string[]): boolean {
  return placed.length === question.tokens.length && placed.every((token, index) => token === question.tokens[index]);
}

export function sentenceBankIsFair(question: SentenceQuestion): boolean {
  return sameMultiset(question.bank, question.tokens);
}
