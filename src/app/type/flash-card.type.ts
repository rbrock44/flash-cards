export interface FlashCard {
  id: string;
  question: string;
  answer: string;
  example?: string | undefined;
  type?: string | undefined;
}

export interface SubCategory {
  id: string;
  name: string;
  flashCards: FlashCard[];
}

export interface MainCategory {
  id: string;
  name: string;
  subCategories: SubCategory[];
}

export interface FlashcardsData {
  categories: MainCategory[];
  /** Set when the decks could not be loaded and these are the built-in ones. */
  isBuiltIn?: boolean;
}

export interface StartSettings {
  showQuestionFirst: boolean;
  isIndexOrder: boolean;
  showExampleAutomatically: boolean;
  /** Study only the cards that are due for review. */
  onlyDue?: boolean;
}
