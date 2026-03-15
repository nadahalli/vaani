export function renderProgressBar(percentage: number): HTMLElement {
  const container = document.createElement('div');
  container.className = 'progress-bar';
  const fill = document.createElement('div');
  fill.className = 'progress-bar-fill';
  fill.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
  container.appendChild(fill);
  return container;
}
