import { CardProgress, Progress, ProgressBackup } from '../type/progress.type';

export function cardKey(categoryId: string, subCategoryId: string, cardId: string): string {
  return [categoryId, subCategoryId, cardId].join('/');
}

export function answerCard(card: CardProgress | undefined, knewIt: boolean, now: Date): CardProgress {
  return {
    right: (card?.right ?? 0) + (knewIt ? 1 : 0),
    wrong: (card?.wrong ?? 0) + (knewIt ? 0 : 1),
    last: now.toISOString(),
  };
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
    [card.right, card.wrong].every(count => Number.isInteger(count) && count >= 0) &&
    typeof card.last === 'string' && !Number.isNaN(Date.parse(card.last));
}
