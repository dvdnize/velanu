import { describe, expect, it } from 'vitest';
import { content } from '../data/content';
import { dailyWord } from './daily';
import { buildQuiz, sentenceBankIsFair, sentenceIsCorrect, sentencePool } from './quiz';
import { dateKey, tokenize } from './text';

describe('tokenize', () => {
  it('keeps hyphens and drops edge punctuation', () => {
    expect(tokenize('Mi-ka ponu ende, asanko.')).toEqual(['Mi-ka', 'ponu', 'ende', 'asanko']);
    expect(tokenize('Tu-ka dovu ende ya?')).toEqual(['Tu-ka', 'dovu', 'ende', 'ya']);
    expect(tokenize('“Mi-ka tu-ro kenao.”')).toEqual(['Mi-ka', 'tu-ro', 'kenao']);
  });
});

describe('daily word', () => {
  it('stays the same for the whole local day', () => {
    const morning = new Date(2026, 11, 6, 8, 15);
    const night = new Date(2026, 11, 6, 23, 40);
    expect(dateKey(morning)).toBe('2026-12-06');
    expect(dailyWord(content.words, morning).word).toBe(dailyWord(content.words, night).word);
  });
});

describe('quizzes use only the supplied material', () => {
  it('builds a meaning round with the answer among the choices', () => {
    const questions = buildQuiz('meaning', content.words, content.phrases, 10, 7);
    expect(questions).toHaveLength(10);
    for (const question of questions) {
      if (question.mode !== 'meaning') throw new Error('wrong mode');
      expect(question.choices).toContain(question.word.english);
      expect(new Set(question.choices).size).toBe(question.choices.length);
      expect(question.choices.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('builds a listen round that includes the spoken word', () => {
    const questions = buildQuiz('listen', content.words, content.phrases, 8, 11);
    for (const question of questions) {
      if (question.mode !== 'listen') throw new Error('wrong mode');
      expect(question.choices.some((choice) => choice.word === question.word.word)).toBe(true);
      expect(new Set(question.choices.map((choice) => choice.word)).size).toBe(question.choices.length);
    }
  });

  it('builds sentences by rearranging real phrases', () => {
    expect(sentencePool(content.phrases).length).toBeGreaterThanOrEqual(10);
    const questions = buildQuiz('sentence', content.words, content.phrases, 10, 21);
    expect(questions.length).toBeGreaterThanOrEqual(10);
    for (const question of questions) {
      if (question.mode !== 'sentence') throw new Error('wrong mode');
      expect(sentenceBankIsFair(question)).toBe(true);
      expect(sentenceIsCorrect(question, question.tokens)).toBe(true);
      expect(question.phrase.type).not.toBe('story');
    }
  });
});
