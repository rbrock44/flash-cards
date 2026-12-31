export interface CardProgress {
  right: number;
  wrong: number;
  /** When the card was last answered, as an ISO timestamp. */
  last: string;
  /** How many reviews in a row were right, which sets the wait before the next one. */
  step: number;
  /** The local day the card is next due, as yyyy-MM-dd. */
  due: string;
}

/** Keyed by category, sub category and card id, since card ids repeat between decks. */
export type Progress = Record<string, CardProgress>;

export interface ProgressBackup {
  app: 'flash-cards';
  version: 1;
  cards: Progress;
}
