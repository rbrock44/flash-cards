import { FlashCard } from '../type/flash-card.type';

/** A shuffled copy; the deck itself keeps its order so it can still be studied in order later. */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** The deck in the order a link names. Cards the link doesn't mention come first, in deck order. */
export function orderByIds(cards: FlashCard[], ids: string[]): FlashCard[] {
  return [...cards].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

export function hasExamples(cards: FlashCard[]): boolean {
  return cards.some(card => (card.example ?? '').trim().length > 0);
}
