import type { Profile } from '../../data/types.ts';
import { curriculum } from '../../data/curriculum.ts';
import { db } from '../../data/db.ts';

export function renderProgressScreen(profile: Profile): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';

  async function loadAndRender() {
    const srsItems = await db.srsItems.where('profileId').equals(profile.id!).toArray();
    const lessons = await db.lessons.where('profileId').equals(profile.id!).toArray();
    const completedLessons = lessons.filter((l) => l.completed);

    const completedNodes = new Set<string>();
    // A node is complete if it has lessons and all are completed
    for (const node of curriculum) {
      const nodeLessons = lessons.filter((l) => l.nodeId === node.id);
      if (nodeLessons.length > 0 && nodeLessons.every((l) => l.completed)) {
        completedNodes.add(node.id);
      }
    }

    const totalWords = srsItems.length;
    const learnedWords = srsItems.filter((i) => i.interval >= 21).length;
    const dueNow = srsItems.filter((i) => i.dueAt <= Date.now()).length;

    screen.innerHTML = `
      <h1>Progress</h1>

      <div class="card mt-16">
        <h3 class="mb-12">Stats</h3>
        <div class="stat-row">
          <span>Words learned</span>
          <span class="stat-value">${totalWords}</span>
        </div>
        <div class="stat-row">
          <span>Mastered (21+ day interval)</span>
          <span class="stat-value">${learnedWords}</span>
        </div>
        <div class="stat-row">
          <span>Due for review</span>
          <span class="stat-value">${dueNow}</span>
        </div>
        <div class="stat-row">
          <span>Lessons completed</span>
          <span class="stat-value">${completedLessons.length}</span>
        </div>
      </div>

      <div class="card mt-16">
        <h3 class="mb-12">Curriculum Map</h3>
        <div id="curriculum-map"></div>
      </div>
    `;

    const mapContainer = screen.querySelector('#curriculum-map')!;
    let currentSublevel = '';

    for (const node of curriculum) {
      // Add sublevel header
      if (node.sublevel !== currentSublevel) {
        currentSublevel = node.sublevel;
        const header = document.createElement('h3');
        header.className = 'mt-12 mb-8';
        header.textContent = node.sublevel;
        mapContainer.appendChild(header);
      }

      const isCompleted = completedNodes.has(node.id);
      const isCurrent = node.id === profile.currentNode;
      const currentIdx = curriculum.findIndex((n) => n.id === profile.currentNode);
      const nodeIdx = curriculum.findIndex((n) => n.id === node.id);
      const isLocked = !isCompleted && !isCurrent && nodeIdx > currentIdx;

      const nodeEl = document.createElement('div');
      nodeEl.className = `curriculum-node ${isCompleted ? 'completed' : isCurrent ? 'current' : isLocked ? 'locked' : ''}`;

      const dotClass = isCompleted ? 'completed' : isCurrent ? 'current' : 'locked';

      nodeEl.innerHTML = `
        <div class="node-dot ${dotClass}"></div>
        <div>
          <div style="font-weight: 500;">${node.title}</div>
          <div class="text-sm text-muted">${node.grammarFocus}</div>
        </div>
      `;

      mapContainer.appendChild(nodeEl);
    }
  }

  void loadAndRender();
  return screen;
}
