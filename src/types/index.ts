export type Difficulty = "intermediate" | "advanced";

export type Category =
  | "Israel"
  | "Food"
  | "Culture"
  | "Travel"
  | "Education"
  | "Career"
  | "Lifestyle"
  | "Hebrew & Israel"
  | "Childhood"
  | "Relationships"
  | "Values"
  | "Personal Growth"
  | "Future Goals"
  | "Life Experiences";

export type StudyMode = "conversation" | "flashcard";

export interface Card {
  id: string;
  category: Category;
  difficulty: Difficulty;
  questionHebrew: string;
  answerStarterHebrew: string;
  transliteration: string;
  englishTranslation: string;
}

export interface AppState {
  currentIndex: number;
  filteredCards: Card[];
  favorites: Set<string>;
  studyMode: StudyMode;
  selectedCategory: Category | "All";
  selectedDifficulty: Difficulty | "All";
  isFlipped: boolean;
  isAnswerRevealed: boolean;
}
