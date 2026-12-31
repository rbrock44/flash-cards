export interface CardProgress {
  right: number;
  wrong: number;
  /** When the card was last answered, as an ISO timestamp. */
  last: string;
}

/** Keyed by category, sub category and card id, since card ids repeat between decks. */
export type Progress = Record<string, CardProgress>;

export interface ProgressBackup {
  app: 'flash-cards';
  version: 1;
  cards: Progress;
}
