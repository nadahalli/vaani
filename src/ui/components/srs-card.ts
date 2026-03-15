import type { SrsItem, SrsQuality } from '../../data/types.ts';

export function renderSrsCard(
  item: SrsItem,
  onRate: (quality: SrsQuality) => void,
): HTMLElement {
  const card = document.createElement('div');
  card.className = 'exercise-card srs-card';

  card.innerHTML = `
    <div class="word">${item.lemma}</div>
    <div class="example">${item.example}</div>
    <div class="translation">${item.translation}</div>
    <button class="btn btn-secondary btn-full mt-16 reveal-btn">Show Translation</button>
    <div class="srs-rating-buttons hidden">
      <button class="btn btn-again" data-quality="1">Again</button>
      <button class="btn btn-hard" data-quality="3">Hard</button>
      <button class="btn btn-good" data-quality="5">Good</button>
    </div>
  `;

  const revealBtn = card.querySelector('.reveal-btn')!;
  const translationEl = card.querySelector('.translation')!;
  const ratingBtns = card.querySelector('.srs-rating-buttons')!;

  revealBtn.addEventListener('click', () => {
    translationEl.classList.add('revealed');
    revealBtn.classList.add('hidden');
    ratingBtns.classList.remove('hidden');
  });

  ratingBtns.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const quality = Number(btn.dataset.quality) as SrsQuality;
      onRate(quality);
    });
  });

  return card;
}
