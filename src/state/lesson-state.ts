import type { Lesson, SrsItem, SrsQuality, ExerciseResult, Exercise } from '../data/types.ts';
import { checkAnswer } from '../core/answer-checker.ts';

export class LessonState {
  lesson: Lesson;
  phase: 'review' | 'input' | 'production' = 'review';
  currentIndex: number = 0;
  results: ExerciseResult[] = [];
  srsItems: SrsItem[];
  listeners: Set<() => void> = new Set();

  constructor(lesson: Lesson, srsItems: SrsItem[]) {
    this.lesson = lesson;
    this.srsItems = srsItems;

    // Skip review phase if no SRS items are due
    if (srsItems.length === 0) {
      this.phase = 'input';
    }
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(): void {
    for (const fn of this.listeners) fn();
  }

  submitSrsRating(quality: SrsQuality): void {
    this.results.push({
      correct: quality >= 3,
      quality,
      userAnswer: '',
    });
    this.currentIndex++;
    this.notify();
  }

  submitComprehensionAnswer(selectedIndex: number): { correct: boolean } {
    const question = this.lesson.comprehensionQuestions[this.currentIndex];
    const correct = selectedIndex === question.correctIndex;

    this.results.push({
      correct,
      quality: correct ? 5 : 1,
      userAnswer: String(selectedIndex),
    });
    this.currentIndex++;
    this.notify();
    return { correct };
  }

  submitExerciseAnswer(answer: string): ExerciseResult {
    const exercise = this.getCurrentExercise();
    if (!exercise) {
      const result: ExerciseResult = { correct: false, quality: 1, userAnswer: answer };
      return result;
    }

    let correctAnswer: string;
    let alternatives: string[] | undefined;

    switch (exercise.type) {
      case 'cloze':
        correctAnswer = exercise.answer;
        break;
      case 'translation':
        correctAnswer = exercise.answer;
        alternatives = exercise.acceptableAlternatives;
        break;
      case 'reorder':
        correctAnswer = exercise.answer;
        break;
      case 'mcq':
        correctAnswer = exercise.options[exercise.correctIndex];
        break;
    }

    // For MCQ, do an exact match on option text
    let check: { correct: boolean; quality: SrsQuality };
    if (exercise.type === 'mcq') {
      const correct = answer.trim() === correctAnswer;
      check = { correct, quality: correct ? 5 : 1 };
    } else {
      check = checkAnswer(answer, correctAnswer);

      // Check acceptable alternatives for translation exercises
      if (!check.correct && alternatives) {
        for (const alt of alternatives) {
          const altCheck = checkAnswer(answer, alt);
          if (altCheck.correct || altCheck.quality > check.quality) {
            check = altCheck;
          }
          if (check.correct) break;
        }
      }
    }

    const result: ExerciseResult = {
      correct: check.correct,
      quality: check.quality,
      userAnswer: answer,
    };

    this.results.push(result);
    this.currentIndex++;
    this.notify();
    return result;
  }

  nextPhase(): void {
    this.currentIndex = 0;
    if (this.phase === 'review') {
      this.phase = 'input';
    } else if (this.phase === 'input') {
      this.phase = 'production';
    }
    this.notify();
  }

  isPhaseComplete(): boolean {
    switch (this.phase) {
      case 'review':
        return this.currentIndex >= this.srsItems.length;
      case 'input':
        return this.currentIndex >= this.lesson.comprehensionQuestions.length;
      case 'production':
        return this.currentIndex >= this.lesson.exercises.length;
    }
  }

  getCompletionSummary(): {
    totalExercises: number;
    correct: number;
    newWords: number;
    srsUpdates: number;
  } {
    const correct = this.results.filter((r) => r.correct).length;
    return {
      totalExercises: this.results.length,
      correct,
      newWords: this.lesson.newVocab.length,
      srsUpdates: this.srsItems.length,
    };
  }

  private getCurrentExercise(): Exercise | undefined {
    return this.lesson.exercises[this.currentIndex];
  }
}
