import type { SrsItem, SrsQuality } from '../../data/types.ts';
import { renderSrsCard } from '../components/srs-card.ts';
import { calculateSrs } from '../../core/srs.ts';
import { db } from '../../data/db.ts';

interface ReviewCallbacks {
  onComplete: () => void;
}

export function renderReviewScreen(
  items: SrsItem[],
  callbacks: ReviewCallbacks,
): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';

  let currentIndex = 0;
  let reviewed = 0;

  function render() {
    screen.innerHTML = '';

    if (currentIndex >= items.length) {
      renderComplete();
      return;
    }

    const header = document.createElement('div');
    header.className = 'flex-between mb-16';
    header.innerHTML = `
      <h2>Review</h2>
      <span class="text-muted">${currentIndex + 1} / ${items.length}</span>
    `;
    screen.appendChild(header);

    // Progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'progress-bar mb-24';
    progressBar.innerHTML = `<div class="progress-bar-fill" style="width: ${(currentIndex / items.length) * 100}%"></div>`;
    screen.appendChild(progressBar);

    const item = items[currentIndex];
    const card = renderSrsCard(item, async (quality: SrsQuality) => {
      const updates = calculateSrs(item, quality);
      await db.srsItems.update(item.id!, updates);
      reviewed++;
      currentIndex++;
      render();
    });
    screen.appendChild(card);
  }

  function renderComplete() {
    screen.innerHTML = `
      <div style="padding-top: 60px; text-align: center;">
        <h1>Review Complete</h1>
        <p class="text-muted mt-8">${reviewed} words reviewed</p>
        <button class="btn btn-primary btn-full mt-24" id="done-btn">Back to Dashboard</button>
      </div>
    `;

    screen.querySelector('#done-btn')!.addEventListener('click', callbacks.onComplete);
  }

  if (items.length === 0) {
    screen.innerHTML = `
      <div style="padding-top: 60px; text-align: center;">
        <h1>No Reviews Due</h1>
        <p class="text-muted mt-8">Come back later when words are due for review.</p>
        <button class="btn btn-secondary btn-full mt-24" id="back-btn">Back to Dashboard</button>
      </div>
    `;
    screen.querySelector('#back-btn')!.addEventListener('click', callbacks.onComplete);
  } else {
    render();
  }

  return screen;
}
