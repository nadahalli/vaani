const STORAGE_KEY = 'vaani-api-key';

export function initApiKey(): string | null {
  const hash = window.location.hash;
  const match = hash.match(/^#key=(sk-ant-.+)$/);

  if (match) {
    const key = match[1];
    localStorage.setItem(STORAGE_KEY, key);
    history.replaceState(null, '', window.location.pathname);
    return key;
  }

  return localStorage.getItem(STORAGE_KEY);
}

export function getApiKey(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function setApiKey(key: string): void {
  localStorage.setItem(STORAGE_KEY, key);
}

export function clearApiKey(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getShareUrl(): string {
  const key = localStorage.getItem(STORAGE_KEY);
  return window.location.origin + window.location.pathname + '#key=' + (key ?? '');
}
