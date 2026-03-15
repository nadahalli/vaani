import './ui/styles.css';
import type { Screen, Lesson, Profile, CurriculumNodeId } from './data/types.ts';
import { db } from './data/db.ts';
import { initApiKey } from './api/api-key.ts';
import { renderNavBar } from './ui/components/nav-bar.ts';
import { renderOnboardingScreen } from './ui/screens/onboarding-screen.ts';
import { renderDashboardScreen } from './ui/screens/dashboard-screen.ts';
import { renderLessonScreen } from './ui/screens/lesson-screen.ts';
import { renderReviewScreen } from './ui/screens/review-screen.ts';
import { renderProgressScreen } from './ui/screens/progress-screen.ts';
import { renderSettingsScreen } from './ui/screens/settings-screen.ts';
import { curriculum } from './data/curriculum.ts';
import { SrsState } from './state/srs-state.ts';

const app = document.getElementById('app')!;
let currentScreen: Screen = 'onboarding';
let profile: Profile | null = null;
let activeLessonForScreen: Lesson | null = null;

const srsState = new SrsState();

async function init() {
  // Handle API key from URL fragment
  initApiKey();

  // Try to load existing profile
  const profiles = await db.profiles.toArray();
  if (profiles.length > 0) {
    profile = profiles[0];
    currentScreen = 'dashboard';
  }

  // Handle hash navigation
  const hash = window.location.hash.replace('#', '').split('?')[0];
  if (hash && hash !== 'key' && !hash.startsWith('key=')) {
    const validScreens: Screen[] = ['onboarding', 'dashboard', 'lesson', 'review', 'progress', 'settings'];
    if (validScreens.includes(hash as Screen)) {
      // Only navigate to hash screen if we have a profile (except onboarding)
      if (hash === 'onboarding' || profile) {
        currentScreen = hash as Screen;
      }
    }
  }

  render();

  window.addEventListener('hashchange', () => {
    const newHash = window.location.hash.replace('#', '').split('?')[0];
    const validScreens: Screen[] = ['dashboard', 'lesson', 'review', 'progress', 'settings'];
    if (validScreens.includes(newHash as Screen) && profile) {
      currentScreen = newHash as Screen;
      render();
    }
  });
}

function navigate(screen: Screen) {
  currentScreen = screen;
  window.location.hash = screen;
  render();
}

async function render() {
  app.innerHTML = '';

  const screensWithNav: Screen[] = ['dashboard', 'review', 'progress', 'settings'];
  const showNav = screensWithNav.includes(currentScreen) && profile !== null;

  let screenEl: HTMLElement;

  switch (currentScreen) {
    case 'onboarding':
      screenEl = renderOnboardingScreen({
        onComplete: async (name, topics, assessedLevel) => {
          profile = await createProfile(name, topics, assessedLevel);
          navigate('dashboard');
        },
      });
      break;

    case 'dashboard': {
      const dueCount = profile ? (await srsState.getDueItems(profile.id!)).length : 0;
      screenEl = renderDashboardScreen(profile!, {
        onStartLesson: (lesson: Lesson) => {
          activeLessonForScreen = lesson;
          navigate('lesson');
        },
        onStartReview: () => navigate('review'),
        srsCount: dueCount,
      });
      break;
    }

    case 'lesson': {
      if (!activeLessonForScreen) {
        navigate('dashboard');
        return;
      }
      const dueItems = await srsState.getDueItems(profile!.id!, 10);
      screenEl = renderLessonScreen(activeLessonForScreen, dueItems, {
        onComplete: async (_lesson) => {
          // Check if current node is complete, advance if so
          await checkAndAdvanceNode();
          activeLessonForScreen = null;
          navigate('dashboard');
        },
        onExit: () => {
          activeLessonForScreen = null;
          navigate('dashboard');
        },
      });
      break;
    }

    case 'review': {
      const dueItems = await srsState.getDueItems(profile!.id!, 20);
      screenEl = renderReviewScreen(dueItems, {
        onComplete: () => navigate('dashboard'),
      });
      break;
    }

    case 'progress':
      screenEl = renderProgressScreen(profile!);
      break;

    case 'settings':
      screenEl = renderSettingsScreen(profile!, {
        onNavigate: navigate,
        onProfileReset: () => {
          profile = null;
          navigate('onboarding');
        },
      });
      break;

    default:
      screenEl = document.createElement('div');
      screenEl.textContent = 'Unknown screen';
  }

  app.appendChild(screenEl);

  if (showNav) {
    app.appendChild(renderNavBar(currentScreen, navigate));
  }
}

async function createProfile(name: string, topics: string[], assessedLevel: CurriculumNodeId): Promise<Profile> {
  const newProfile: Profile = {
    name,
    topics,
    assessedLevel,
    currentNode: assessedLevel,
    knownWords: [],
    createdAt: Date.now(),
  };

  const id = await db.profiles.add(newProfile);
  return { ...newProfile, id: id as number };
}

async function checkAndAdvanceNode() {
  if (!profile) return;

  const nodeLessons = await db.lessons
    .where('[profileId+nodeId]')
    .equals([profile.id!, profile.currentNode])
    .toArray();

  if (nodeLessons.length > 0 && nodeLessons.every((l) => l.completed)) {
    // Find next node
    const currentIdx = curriculum.findIndex((n) => n.id === profile!.currentNode);
    if (currentIdx >= 0 && currentIdx < curriculum.length - 1) {
      const nextNode = curriculum[currentIdx + 1];
      profile.currentNode = nextNode.id;
      await db.profiles.update(profile.id!, { currentNode: nextNode.id });
    }
  }
}

void init();
