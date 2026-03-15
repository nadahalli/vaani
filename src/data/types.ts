// ---- Profile ----

export interface Profile {
  id?: number;
  name: string;
  topics: string[];
  assessedLevel: CurriculumNodeId;
  currentNode: CurriculumNodeId;
  knownWords: string[]; // lemmas
  createdAt: number;
}

// ---- SRS ----

export interface SrsItem {
  id?: number;
  profileId: number;
  lemma: string;
  example: string;
  translation: string;
  easeFactor: number;
  interval: number; // days
  repetitions: number;
  dueAt: number; // epoch ms
  lastReviewedAt: number;
}

export type SrsQuality = 0 | 1 | 2 | 3 | 4 | 5;

// ---- Curriculum ----

export type CurriculumNodeId =
  | 'A2.1-1' | 'A2.1-2' | 'A2.1-3'
  | 'A2.2-1' | 'A2.2-2'
  | 'B1.1-1' | 'B1.1-2' | 'B1.1-3'
  | 'B1.2-1' | 'B1.2-2' | 'B1.2-3'
  | 'B2.1-1' | 'B2.1-2' | 'B2.1-3'
  | 'B2.2-1' | 'B2.2-2' | 'B2.2-3';

export type CEFRLevel = 'A2' | 'B1' | 'B2';

export interface CurriculumNode {
  id: CurriculumNodeId;
  level: CEFRLevel;
  sublevel: string; // e.g. "A2.1"
  title: string;
  grammarFocus: string;
  targetVocab: string[];
  prerequisite: CurriculumNodeId | null;
  textLength: { min: number; max: number };
}

// ---- Lessons ----

export interface Lesson {
  id?: number;
  profileId: number;
  nodeId: CurriculumNodeId;
  scheduledDate: string; // YYYY-MM-DD
  text: string;
  textTranslation: string;
  vocabAnnotations: VocabAnnotation[];
  comprehensionQuestions: ComprehensionQuestion[];
  exercises: Exercise[];
  newVocab: NewVocabItem[];
  completed: boolean;
  completedAt?: number;
}

export interface VocabAnnotation {
  word: string;
  lemma: string;
  translation: string;
}

export interface ComprehensionQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export type Exercise =
  | ClozeExercise
  | TranslationExercise
  | ReorderExercise
  | McqExercise;

export interface ClozeExercise {
  type: 'cloze';
  sentence: string; // with ___ for blank
  answer: string;
  hint?: string;
}

export interface TranslationExercise {
  type: 'translation';
  english: string;
  answer: string;
  acceptableAlternatives?: string[];
}

export interface ReorderExercise {
  type: 'reorder';
  words: string[]; // shuffled
  answer: string; // correct sentence
}

export interface McqExercise {
  type: 'mcq';
  question: string;
  options: string[];
  correctIndex: number;
}

export interface NewVocabItem {
  lemma: string;
  example: string;
  translation: string;
}

// ---- Assessment ----

export interface AssessmentItem {
  id: string;
  level: CurriculumNodeId;
  type: 'cloze' | 'translation' | 'mcq';
  question: string;
  options?: string[];
  correctAnswer: string;
  correctIndex?: number;
}

// ---- App State ----

export type Screen = 'onboarding' | 'dashboard' | 'lesson' | 'review' | 'progress' | 'settings';

export interface LessonPhaseState {
  phase: 'review' | 'input' | 'production';
  currentIndex: number;
  results: ExerciseResult[];
}

export interface ExerciseResult {
  correct: boolean;
  quality: SrsQuality;
  userAnswer: string;
}
