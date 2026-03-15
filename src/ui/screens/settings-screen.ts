import type { Profile, Screen } from '../../data/types.ts';
import { getApiKey, setApiKey, clearApiKey, getShareUrl } from '../../api/api-key.ts';
import { db } from '../../data/db.ts';

interface SettingsCallbacks {
  onNavigate: (screen: Screen) => void;
  onProfileReset: () => void;
}

export function renderSettingsScreen(
  profile: Profile,
  callbacks: SettingsCallbacks,
): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';

  const currentKey = getApiKey();
  const maskedKey = currentKey ? currentKey.slice(0, 10) + '...' + currentKey.slice(-4) : 'Not set';

  screen.innerHTML = `
    <h1>Settings</h1>

    <div class="card mt-16">
      <h3 class="mb-12">Profile</h3>
      <div class="stat-row">
        <span>Name</span>
        <span>${profile.name}</span>
      </div>
      <div class="stat-row">
        <span>Topics</span>
        <span class="text-sm">${profile.topics.join(', ')}</span>
      </div>
      <div class="stat-row">
        <span>Current Level</span>
        <span class="level-badge ${profile.currentNode.startsWith('A') ? 'a2' : profile.currentNode.startsWith('B1') ? 'b1' : 'b2'}">${profile.currentNode.replace(/-\d$/, '')}</span>
      </div>
    </div>

    <div class="card mt-16">
      <h3 class="mb-12">API Key</h3>
      <p class="text-sm text-muted mb-12">${maskedKey}</p>
      <input type="password" id="api-key-input" placeholder="sk-ant-..." value="${currentKey ?? ''}" />
      <div class="flex gap-8 mt-12">
        <button class="btn btn-secondary" id="save-key-btn" style="flex:1">Save Key</button>
        <button class="btn btn-ghost" id="clear-key-btn">Clear</button>
      </div>
    </div>

    <div class="card mt-16">
      <h3 class="mb-12">Share</h3>
      <p class="text-sm text-muted mb-12">Share this URL with Kriti to set up her profile with the same API key:</p>
      <button class="btn btn-secondary btn-full" id="share-btn">Copy Share Link</button>
    </div>

    <div class="card mt-16">
      <h3 class="mb-12" style="color: var(--error);">Danger Zone</h3>
      <button class="btn btn-ghost btn-full" id="reset-btn" style="color: var(--error);">Reset Profile & Data</button>
    </div>
  `;

  // Save API key
  screen.querySelector('#save-key-btn')!.addEventListener('click', () => {
    const input = screen.querySelector('#api-key-input') as HTMLInputElement;
    const key = input.value.trim();
    if (key) {
      setApiKey(key);
      alert('API key saved.');
    }
  });

  // Clear API key
  screen.querySelector('#clear-key-btn')!.addEventListener('click', () => {
    clearApiKey();
    const input = screen.querySelector('#api-key-input') as HTMLInputElement;
    input.value = '';
    alert('API key cleared.');
  });

  // Share link
  screen.querySelector('#share-btn')!.addEventListener('click', async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      alert('Share link copied to clipboard!');
    } catch {
      // Fallback
      prompt('Copy this share link:', url);
    }
  });

  // Reset
  screen.querySelector('#reset-btn')!.addEventListener('click', async () => {
    if (!confirm('This will delete your profile, lessons, and all SRS data. Are you sure?')) return;
    await db.profiles.clear();
    await db.srsItems.clear();
    await db.lessons.clear();
    localStorage.removeItem('vaani-api-key');
    callbacks.onProfileReset();
  });

  return screen;
}
