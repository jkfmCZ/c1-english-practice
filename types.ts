export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  WRITING = 'WRITING',
  VOCABULARY = 'VOCABULARY',
  USE_OF_ENGLISH = 'USE_OF_ENGLISH',
  READING = 'READING',
  QUICK_DRILL = 'QUICK_DRILL'
}

export interface WritingFeedback {
  score: number;
  bandScore: string;
  coherence: string;
  grammar: string;
  vocabulary: string;
  improvedVersion: string;
}

export interface VocabCard {
  word: string;
  definition: string;
  example: string;
  czechTranslation: string;
  memoryAid: string; // Mnemonic or association
  usageContext: string; // When to use this (Formal, Essay, etc.)
}

export interface UseOfEnglishExercise {
  type: 'multiple_choice_cloze' | 'open_cloze' | 'word_formation' | 'key_word_transformation';
  title: string;
  text?: string; // For cloze tasks
  items: {
    id: number;
    question: string; // Or the gap context
    options?: string[]; // For multiple choice
    correctAnswer: string;
    explanation: string;
  }[];
}

export interface ReadingExercise {
  title: string;
  text: string;
  questions: {
    id: number;
    questionText: string;
    options: string[];
    correctAnswerIndex: number;
    explanation: string; // Why the correct answer is correct AND why others are wrong
  }[];
}
