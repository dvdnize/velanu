import type { CardMark, QuizResult } from '../types';

const CARD_KEY = 'velanu.cards.v1';
const QUIZ_KEY = 'velanu.quizzes.v1';

type Listener = () => void;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode and full storage should not crash a study session.
  }
}

let cards: Record<string, CardMark> = readJSON(CARD_KEY, {});
let quizzes: QuizResult[] = readJSON(QUIZ_KEY, []);
const cardListeners = new Set<Listener>();
const quizListeners = new Set<Listener>();

function emit(listeners: Set<Listener>) {
  for (const listener of listeners) listener();
}

export function subscribeCards(listener: Listener) {
  cardListeners.add(listener);
  return () => cardListeners.delete(listener);
}

export function getCards() {
  return cards;
}

export function setCard(word: string, mark: CardMark) {
  cards = { ...cards, [word]: mark };
  writeJSON(CARD_KEY, cards);
  emit(cardListeners);
}

export function subscribeQuizzes(listener: Listener) {
  quizListeners.add(listener);
  return () => quizListeners.delete(listener);
}

export function getQuizzes() {
  return quizzes;
}

export function recordQuiz(result: QuizResult) {
  quizzes = [result, ...quizzes].slice(0, 30);
  writeJSON(QUIZ_KEY, quizzes);
  emit(quizListeners);
}

export function resetProgress() {
  cards = {};
  quizzes = [];
  writeJSON(CARD_KEY, cards);
  writeJSON(QUIZ_KEY, quizzes);
  emit(cardListeners);
  emit(quizListeners);
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}
