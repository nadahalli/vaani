import type { AssessmentItem, CurriculumNodeId } from '../data/types.ts';
import { assessmentBank } from '../data/assessment-bank.ts';

const LEVELS_ORDER: CurriculumNodeId[] = [
  'A2.1-1', 'A2.2-1', 'B1.1-1', 'B1.2-1', 'B2.1-1', 'B2.2-1',
];

const ITEMS_PER_LEVEL = 3;
const MAX_ITEMS = 20;
const PASS_THRESHOLD = 2; // out of 3

export function getNextAssessmentItems(
  answeredItems: { itemId: string; correct: boolean }[],
): { items: AssessmentItem[]; done: boolean; placedAt: CurriculumNodeId | null } {
  if (answeredItems.length >= MAX_ITEMS) {
    const placement = determinePlacement(answeredItems);
    return { items: [], done: true, placedAt: placement };
  }

  // Figure out which level we're currently testing and how many items
  // have been answered at that level.
  const answeredIds = new Set(answeredItems.map((a) => a.itemId));

  // Walk through levels in order. For each level, check how many items
  // from that level have been answered.
  let currentLevelIdx = 2; // Start at B1.1-1 (index 2)
  let levelCorrect = 0;
  let levelAnswered = 0;

  for (const answered of answeredItems) {
    const bankItem = assessmentBank.find((b) => b.id === answered.itemId);
    if (!bankItem) continue;

    const lvlIdx = LEVELS_ORDER.indexOf(bankItem.level);
    if (lvlIdx < 0) continue;

    // Track the current level we're testing at based on progression.
    if (lvlIdx === currentLevelIdx) {
      levelAnswered++;
      if (answered.correct) levelCorrect++;

      if (levelAnswered === ITEMS_PER_LEVEL) {
        if (levelCorrect >= PASS_THRESHOLD) {
          // Advance
          currentLevelIdx++;
          levelCorrect = 0;
          levelAnswered = 0;
        }
        // If failed, placement logic below handles it
      }
    }
  }

  // Check if we finished a level and failed
  if (levelAnswered === ITEMS_PER_LEVEL && levelCorrect < PASS_THRESHOLD) {
    // Place at current level or one below if this is the starting level
    let placedIdx = currentLevelIdx;
    if (currentLevelIdx === 2 && levelCorrect < PASS_THRESHOLD) {
      // Failed the starting level (B1.1-1), place one below
      placedIdx = currentLevelIdx - 1;
    }
    const placedAt = LEVELS_ORDER[Math.max(0, placedIdx)];
    return { items: [], done: true, placedAt };
  }

  // Check if we've gone past the last level (passed everything)
  if (currentLevelIdx >= LEVELS_ORDER.length) {
    return { items: [], done: true, placedAt: LEVELS_ORDER[LEVELS_ORDER.length - 1] };
  }

  // Get items for current level that haven't been answered yet
  const currentLevel = LEVELS_ORDER[currentLevelIdx];
  const available = assessmentBank.filter(
    (item) => item.level === currentLevel && !answeredIds.has(item.id),
  );

  const needed = ITEMS_PER_LEVEL - levelAnswered;
  const items = available.slice(0, needed);

  return { items, done: false, placedAt: null };
}

function determinePlacement(
  answeredItems: { itemId: string; correct: boolean }[],
): CurriculumNodeId {
  // Group answers by level and find the highest passed level
  let highestPassed = -1;

  for (let i = 0; i < LEVELS_ORDER.length; i++) {
    const level = LEVELS_ORDER[i];
    const levelAnswers = answeredItems.filter((a) => {
      const bankItem = assessmentBank.find((b) => b.id === a.itemId);
      return bankItem?.level === level;
    });
    const correct = levelAnswers.filter((a) => a.correct).length;
    if (levelAnswers.length >= ITEMS_PER_LEVEL && correct >= PASS_THRESHOLD) {
      highestPassed = i;
    }
  }

  if (highestPassed < 0) return LEVELS_ORDER[0];
  if (highestPassed >= LEVELS_ORDER.length - 1) return LEVELS_ORDER[LEVELS_ORDER.length - 1];
  return LEVELS_ORDER[highestPassed + 1];
}
