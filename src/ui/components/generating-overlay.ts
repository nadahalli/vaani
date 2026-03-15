export function showGeneratingOverlay(message: string = 'Generating lessons...'): HTMLElement {
  const overlay = document.createElement('div');
  overlay.className = 'generating-overlay';
  overlay.innerHTML = `<div class="spinner"></div><p>${message}</p>`;
  document.body.appendChild(overlay);
  return overlay;
}

export function hideGeneratingOverlay(overlay: HTMLElement): void {
  overlay.remove();
}
