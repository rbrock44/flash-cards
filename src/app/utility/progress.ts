import { CardProgress, Progress, ProgressBackup } from '../type/progress.type';

// Days until the next review after that many right answers in a row.
const REVIEW_WAITS = [0, 1, 3, 7, 14, 30];

export function cardKey(categoryId: string, subCategoryId: string, cardId: string): string {
  return [categoryId, subCategoryId, cardId].join('/');
}

/**
 * A right answer moves the card to a longer wait and a miss makes it due again today. Answering
 * a card right before it is due is practice, so it leaves the schedule as it was.
 */
export function answerCard(card: CardProgress | undefined, knewIt: boolean, now: Date): CardProgress {
  const isEarly = !!card && !isDue(card, now);
  const step = !knewIt ? 0 : isEarly ? card.step : Math.min((card?.step ?? 0) + 1, REVIEW_WAITS.length - 1);

  return {
    right: (card?.right ?? 0) + (knewIt ? 1 : 0),
    wrong: (card?.wrong ?? 0) + (knewIt ? 0 : 1),
    last: now.toISOString(),
    step,
    due: knewIt && isEarly ? card.due : toDay(now, REVIEW_WAITS[step]),
  };
}

/** Whether a studied card is ready for review. Cards never studied are new, not due. */
export function isDue(card: CardProgress | undefined, now: Date): boolean {
  return !!card && card.due <= toDay(now);
}

function toDay(date: Date, daysAhead = 0): string {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() + daysAhead);
  return [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(part => String(part).padStart(2, '0')).join('-');
}

/** Both sets of cards; where they share one, the most recently answered wins. */
export function mergeProgress(current: Progress, incoming: Progress): Progress {
  const merged = { ...current };
  for (const [key, card] of Object.entries(incoming)) {
    if (!merged[key] || card.last > merged[key].last) {
      merged[key] = card;
    }
  }
  return merged;
}

/** The entries that are usable; anything else is left out. */
export function readCards(value: unknown): Progress {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(Object.entries(value).filter(([, card]) => isCardProgress(card)));
}

export function toBackup(cards: Progress): ProgressBackup {
  return { app: 'flash-cards', version: 1, cards };
}

/** Reads a backup file, or throws when it isn't one. */
export function parseBackup(text: string): Progress {
  let backup: Partial<ProgressBackup> | null = null;
  try {
    backup = JSON.parse(text);
  } catch {
    // Reported below with every other kind of wrong file.
  }

  if (backup?.app !== 'flash-cards' || backup.version !== 1) {
    throw new Error('That file is not a Flash Cards progress backup.');
  }
  return readCards(backup.cards);
}

function isCardProgress(value: unknown): value is CardProgress {
  const card = value as CardProgress | null;
  return typeof card === 'object' && card !== null &&
    [card.right, card.wrong, card.step].every(count => Number.isInteger(count) && count >= 0) &&
    typeof card.last === 'string' && !Number.isNaN(Date.parse(card.last)) &&
    typeof card.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(card.due);
}
