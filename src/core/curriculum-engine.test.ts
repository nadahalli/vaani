import { describe, it, expect, vi } from 'vitest';
import type { CurriculumNode, CurriculumNodeId } from '../data/types.ts';

const mockCurriculum: CurriculumNode[] = [
  { id: 'A2.1-1', level: 'A2', sublevel: 'A2.1', title: 'Node 1', grammarFocus: 'g1', targetVocab: [], prerequisite: null, textLength: { min: 50, max: 100 } },
  { id: 'A2.1-2', level: 'A2', sublevel: 'A2.1', title: 'Node 2', grammarFocus: 'g2', targetVocab: [], prerequisite: 'A2.1-1', textLength: { min: 50, max: 100 } },
  { id: 'A2.1-3', level: 'A2', sublevel: 'A2.1', title: 'Node 3', grammarFocus: 'g3', targetVocab: [], prerequisite: 'A2.1-2', textLength: { min: 50, max: 100 } },
  { id: 'A2.2-1', level: 'A2', sublevel: 'A2.2', title: 'Node 4', grammarFocus: 'g4', targetVocab: [], prerequisite: 'A2.1-3', textLength: { min: 60, max: 120 } },
];

vi.mock('../data/curriculum.ts', () => ({
  curriculum: mockCurriculum,
}));

const { getNextNode, isNodeComplete, getNodeLevel, getProgress } = await import('./curriculum-engine.ts');

describe('getNextNode', () => {
  it('returns the next node in sequence', () => {
    expect(getNextNode('A2.1-1', [])).toBe('A2.1-2');
  });

  it('skips completed nodes', () => {
    expect(getNextNode('A2.1-1', ['A2.1-2'])).toBe('A2.1-3');
  });

  it('returns null at the end of the curriculum', () => {
    expect(getNextNode('A2.2-1', [])).toBeNull();
  });
});

describe('isNodeComplete', () => {
  it('returns true when all lessons are completed', () => {
    const lessons = [
      { id: 1, profileId: 1, nodeId: 'A2.1-1' as CurriculumNodeId, scheduledDate: '2026-01-01', text: '', textTranslation: '', vocabAnnotations: [], comprehensionQuestions: [], exercises: [], newVocab: [], completed: true, completedAt: 1 },
    ];
    expect(isNodeComplete(1, 'A2.1-1', lessons)).toBe(true);
  });

  it('returns false when no lessons exist', () => {
    expect(isNodeComplete(1, 'A2.1-1', [])).toBe(false);
  });

  it('returns false when some lessons are incomplete', () => {
    const lessons = [
      { id: 1, profileId: 1, nodeId: 'A2.1-1' as CurriculumNodeId, scheduledDate: '2026-01-01', text: '', textTranslation: '', vocabAnnotations: [], comprehensionQuestions: [], exercises: [], newVocab: [], completed: true },
      { id: 2, profileId: 1, nodeId: 'A2.1-1' as CurriculumNodeId, scheduledDate: '2026-01-02', text: '', textTranslation: '', vocabAnnotations: [], comprehensionQuestions: [], exercises: [], newVocab: [], completed: false },
    ];
    expect(isNodeComplete(1, 'A2.1-1', lessons)).toBe(false);
  });
});

describe('getNodeLevel', () => {
  it('returns the CEFR level for a known node', () => {
    expect(getNodeLevel('A2.1-1')).toBe('A2');
    expect(getNodeLevel('A2.2-1')).toBe('A2');
  });
});

describe('getProgress', () => {
  it('calculates progress correctly', () => {
    const result = getProgress('A2.1-3', ['A2.1-1', 'A2.1-2']);
    expect(result.completedCount).toBe(2);
    expect(result.totalCount).toBe(4); // mock curriculum has 4 nodes
    expect(result.percentage).toBe(50);
  });

  it('returns 0% when nothing is completed', () => {
    const result = getProgress('A2.1-1', []);
    expect(result.completedCount).toBe(0);
    expect(result.percentage).toBe(0);
  });
});
