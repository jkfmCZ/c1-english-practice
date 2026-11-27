export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  WRITING = 'WRITING',
  VOCABULARY = 'VOCABULARY',
  USE_OF_ENGLISH = 'USE_OF_ENGLISH',
  READING = 'READING',
  QUICK_DRILL = 'QUICK_DRILL'
}

export type ExamLevel = 'B2' | 'C1';

export type UseOfEnglishPart =
  | 'multiple_choice_cloze'
  | 'open_cloze'
  | 'word_formation'
  | 'key_word_transformation';

export type ReadingPart =
  | 'multiple_choice'
  | 'gapped_text'
  | 'multiple_matching';

export interface LevelInfo {
  code: ExamLevel;
  examName: string;
  shortName: string;
  cefrLabel: string;
  writingWordRange: [number, number];
  writingTypes: string[];
  defaultWritingTopic: string;
  keyWordRange: string;
  readingParts: { id: ReadingPart; label: string; shortLabel: string }[];
  vocabTopics: string[];
  dashboardTagline: string;
}

export const EXAM_LEVELS: Record<ExamLevel, LevelInfo> = {
  B2: {
    code: 'B2',
    examName: 'Cambridge B2 First (FCE)',
    shortName: 'B2 First',
    cefrLabel: 'Upper-Intermediate',
    writingWordRange: [140, 190],
    writingTypes: [
      'Essay (Part 1)',
      'Article',
      'Formal Email / Letter',
      'Informal Email / Letter',
      'Report',
      'Review'
    ],
    defaultWritingTopic:
      'In your English class you have been talking about the environment. Now your English teacher has asked you to write an essay: "Every country should invest more money in public transport than in building new roads." Write about: 1. pollution, 2. convenience for people, 3. your own idea.',
    keyWordRange: '2 to 5 words',
    readingParts: [
      { id: 'multiple_choice', label: 'Part 5: Multiple Choice', shortLabel: 'Part 5' },
      { id: 'gapped_text', label: 'Part 6: Gapped Text (Sentences)', shortLabel: 'Part 6' },
      { id: 'multiple_matching', label: 'Part 7: Multiple Matching', shortLabel: 'Part 7' }
    ],
    vocabTopics: [
      'Travel & Holidays',
      'Health & Fitness',
      'Technology in Daily Life',
      'Education & Studying',
      'Environment & Nature',
      'Work & Careers',
      'Entertainment & Media',
      'Friends & Relationships',
      'Shopping & Money',
      'Hobbies & Free Time'
    ],
    dashboardTagline:
      'Ready to ace Cambridge B2 First (FCE)? Practice realistic Parts 1–7 reading, grammar, 140–190 word writing tasks, and everyday B2 vocabulary.'
  },
  C1: {
    code: 'C1',
    examName: 'Cambridge C1 Advanced (CAE)',
    shortName: 'C1 Advanced',
    cefrLabel: 'Advanced',
    writingWordRange: [220, 260],
    writingTypes: [
      'Essay (Part 1)',
      'Report',
      'Proposal',
      'Review',
      'Formal Letter / Email',
      'Informal Letter / Email'
    ],
    defaultWritingTopic:
      'Your class has attended a panel discussion on ways governments can encourage people to adopt healthier lifestyles. Write an essay discussing two of the following methods (public health campaigns, taxes on unhealthy food, free sports facilities) and explain which method is more effective, giving reasons to support your opinion.',
    keyWordRange: '3 to 6 words',
    readingParts: [
      { id: 'multiple_choice', label: 'Part 5: Multiple Choice', shortLabel: 'Part 5' },
      { id: 'gapped_text', label: 'Part 6: Gapped Text (Paragraphs)', shortLabel: 'Part 6' },
      { id: 'multiple_matching', label: 'Part 8: Multiple Matching', shortLabel: 'Part 8' }
    ],
    vocabTopics: [
      'Advanced Technology & AI',
      'Environmental Sustainability',
      'Global Economics',
      'Social Psychology',
      'Urban Development',
      'Legal Systems',
      'Art & Aesthetics',
      'Media & Censorship',
      'Education Systems',
      'Workplace Ethics'
    ],
    dashboardTagline:
      'Ready to master Cambridge C1 Advanced (CAE)? Practice nuanced Use of English, dense reading passages, 220–260 word writing tasks, and high-yield C1 vocabulary.'
  }
};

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
  memoryAid: string;
  usageContext: string;
}

export interface UseOfEnglishExercise {
  type: UseOfEnglishPart;
  title: string;
  text?: string;
  items: {
    id: number;
    question: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
  }[];
}

export interface ReadingExercise {
  part: ReadingPart;
  title: string;
  instructions?: string;
  text: string;
  sections?: {
    label: string;
    title?: string;
    content: string;
  }[];
  candidateSentences?: {
    label: string;
    text: string;
  }[];
  questions: {
    id: number;
    questionText: string;
    options: string[];
    correctAnswerIndex: number;
    explanation: string;
  }[];
}
