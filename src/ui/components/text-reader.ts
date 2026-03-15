import type { VocabAnnotation } from '../../data/types.ts';

export function renderTextReader(
  text: string,
  vocabAnnotations: VocabAnnotation[],
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'text-reader';

  // Build a map of words to their annotations
  const vocabMap = new Map<string, VocabAnnotation>();
  for (const ann of vocabAnnotations) {
    vocabMap.set(ann.word.toLowerCase(), ann);
  }

  // Split text into words while preserving whitespace and punctuation
  const tokens = text.split(/(\s+)/);
  let tooltip: HTMLElement | null = null;

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      container.appendChild(document.createTextNode(token));
      continue;
    }

    // Strip punctuation for lookup
    const cleanWord = token.replace(/[.,!?;:"""''()]/g, '');
    const annotation = vocabMap.get(cleanWord.toLowerCase());

    if (annotation) {
      const span = document.createElement('span');
      span.className = 'vocab-word';
      span.textContent = token;

      span.addEventListener('click', (e) => {
        e.stopPropagation();
        if (tooltip) tooltip.remove();

        tooltip = document.createElement('div');
        tooltip.className = 'vocab-tooltip';
        tooltip.innerHTML = `<strong>${annotation.lemma}</strong>: ${annotation.translation}`;

        const rect = span.getBoundingClientRect();
        tooltip.style.left = `${Math.min(rect.left, window.innerWidth - 200)}px`;
        tooltip.style.top = `${rect.bottom + 8}px`;
        document.body.appendChild(tooltip);

        setTimeout(() => {
          if (tooltip) { tooltip.remove(); tooltip = null; }
        }, 3000);
      });

      container.appendChild(span);
    } else {
      container.appendChild(document.createTextNode(token));
    }
  }

  // Dismiss tooltip on body click
  document.addEventListener('click', () => {
    if (tooltip) { tooltip.remove(); tooltip = null; }
  }, { once: true });

  return container;
}
