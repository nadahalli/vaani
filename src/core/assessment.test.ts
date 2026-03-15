import { describe, it, expect, vi } from 'vitest';
import type { AssessmentItem, CurriculumNodeId } from '../data/types.ts';

// Mock the assessment bank with controlled data
function makeItem(id: string, level: CurriculumNodeId): AssessmentItem {
  return { id, level, type: 'mcq', question: `Q ${id}`, options: ['a', 'b', 'c'], correctAnswer: 'a', correctIndex: 0 };
}

const mockBank: AssessmentItem[] = [
  // 3 items per tested level
  makeItem('a21-1', 'A2.1-1'), makeItem('a21-2', 'A2.1-1'), makeItem('a21-3', 'A2.1-1'),
  makeItem('a22-1', 'A2.2-1'), makeItem('a22-2', 'A2.2-1'), makeItem('a22-3', 'A2.2-1'),
  makeItem('b11-1', 'B1.1-1'), makeItem('b11-2', 'B1.1-1'), makeItem('b11-3', 'B1.1-1'),
  makeItem('b12-1', 'B1.2-1'), makeItem('b12-2', 'B1.2-1'), makeItem('b12-3', 'B1.2-1'),
  makeItem('b21-1', 'B2.1-1'), makeItem('b21-2', 'B2.1-1'), makeItem('b21-3', 'B2.1-1'),
  makeItem('b22-1', 'B2.2-1'), makeItem('b22-2', 'B2.2-1'), makeItem('b22-3', 'B2.2-1'),
];

vi.mock('../data/assessment-bank.ts', () => ({
  assessmentBank: mockBank,
}));

// Import after mock is set up
const { getNextAssessmentItems } = await import('./assessment.ts');

describe('getNextAssessmentItems', () => {
  it('returns B1.1 items on initial call', () => {
    const result = getNextAssessmentItems([]);
    expect(result.done).toBe(false);
    expect(result.items.length).toBe(3);
    expect(result.items[0].level).toBe('B1.1-1');
  });

  it('advances to next level on 2/3 correct', () => {
    const answered = [
      { itemId: 'b11-1', correct: true },
      { itemId: 'b11-2', correct: true },
      { itemId: 'b11-3', correct: false },
    ];
    const result = getNextAssessmentItems(answered);
    expect(result.done).toBe(false);
    expect(result.items[0].level).toBe('B1.2-1');
  });

  it('places on failure at starting level', () => {
    const answered = [
      { itemId: 'b11-1', correct: false },
      { itemId: 'b11-2', correct: true },
      { itemId: 'b11-3', correct: false },
    ];
    const result = getNextAssessmentItems(answered);
    expect(result.done).toBe(true);
    // Failed at B1.1-1 (starting level), so placed one below at A2.2-1
    expect(result.placedAt).toBe('A2.2-1');
  });

  it('places at current level on failure after advancing', () => {
    // Pass B1.1, fail B1.2
    const answered = [
      { itemId: 'b11-1', correct: true },
      { itemId: 'b11-2', correct: true },
      { itemId: 'b11-3', correct: true },
      { itemId: 'b12-1', correct: false },
      { itemId: 'b12-2', correct: false },
      { itemId: 'b12-3', correct: true },
    ];
    const result = getNextAssessmentItems(answered);
    expect(result.done).toBe(true);
    expect(result.placedAt).toBe('B1.2-1');
  });
});
