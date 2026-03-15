import type { CEFRLevel, CurriculumNodeId, Lesson } from '../data/types.ts';
import { curriculum } from '../data/curriculum.ts';

export function getNextNode(
  currentNode: CurriculumNodeId,
  completedNodes: CurriculumNodeId[],
): CurriculumNodeId | null {
  const nodeIds = curriculum.map((n) => n.id);
  const currentIdx = nodeIds.indexOf(currentNode);
  if (currentIdx < 0) return null;

  // Find the next node after currentNode that isn't completed
  for (let i = currentIdx + 1; i < nodeIds.length; i++) {
    if (!completedNodes.includes(nodeIds[i])) {
      return nodeIds[i];
    }
  }

  return null;
}

export function isNodeComplete(
  profileId: number,
  nodeId: CurriculumNodeId,
  lessons: Lesson[],
): boolean {
  const nodeLessons = lessons.filter(
    (l) => l.profileId === profileId && l.nodeId === nodeId,
  );
  return nodeLessons.length > 0 && nodeLessons.every((l) => l.completed);
}

export function getNodeLevel(nodeId: CurriculumNodeId): CEFRLevel {
  const node = curriculum.find((n) => n.id === nodeId);
  if (!node) {
    // Parse from the id: "A2.1-1" -> "A2"
    const match = nodeId.match(/^(A2|B1|B2)/);
    return (match?.[1] ?? 'A2') as CEFRLevel;
  }
  return node.level;
}

export function getProgress(
  _currentNode: CurriculumNodeId,
  completedNodes: CurriculumNodeId[],
): { completedCount: number; totalCount: number; percentage: number } {
  const totalCount = curriculum.length;
  const completedCount = completedNodes.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  return { completedCount, totalCount, percentage };
}
