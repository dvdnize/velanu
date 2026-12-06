import type { Word } from '../types';
import { dateKey, fnv1a } from './text';

export function dailyWord(words: readonly Word[], date = new Date()): Word {
  if (words.length === 0) {
    throw new Error('Cannot choose a daily word from an empty dictionary');
  }
  const index = fnv1a(dateKey(date)) % words.length;
  return words[index];
}
