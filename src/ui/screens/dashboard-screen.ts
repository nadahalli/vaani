import type { Profile, Lesson, CurriculumNode } from '../../data/types.ts';
import { db } from '../../data/db.ts';
import { curriculum } from '../../data/curriculum.ts';
import { generateLesson } from '../../api/claude.ts';
import { getApiKey } from '../../api/api-key.ts';
import { showGeneratingOverlay, hideGeneratingOverlay } from '../components/generating-overlay.ts';

interface DashboardCallbacks {
  onStartLesson: (lesson: Lesson) => void;
  onStartReview: () => void;
  srsCount: number;
}

export function renderDashboardScreen(
  profile: Profile,
  callbacks: DashboardCallbacks,
): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';

  const currentNode = curriculum.find((n) => n.id === profile.currentNode);

  async function loadAndRender() {
    // Get today's lessons
    const today = new Date().toISOString().slice(0, 10);
    const lessons = await db.lessons
      .where('[profileId+nodeId]')
      .equals([profile.id!, profile.currentNode])
      .toArray();

    const todayLesson = lessons.find((l) => l.scheduledDate === today && !l.completed);
    const nextLesson = lessons.find((l) => !l.completed);
    const completedCount = lessons.filter((l) => l.completed).length;
    const totalLessons = lessons.length;

    screen.innerHTML = `
      <h1>Hallo, ${profile.name}!</h1>

      ${callbacks.srsCount > 0 ? `
        <div class="card" id="srs-card" style="cursor: pointer;">
          <div class="flex-between">
            <div>
              <h3>Review Due</h3>
              <p class="text-muted text-sm">${callbacks.srsCount} words to review</p>
            </div>
            <span class="badge">${callbacks.srsCount}</span>
          </div>
        </div>
      ` : ''}

      <div class="card mt-12" id="lesson-card">
        <div class="flex-between mb-8">
          <h2>Current: ${currentNode?.title ?? profile.currentNode}</h2>
          <span class="level-badge ${currentNode?.level.toLowerCase()}">${currentNode?.sublevel}</span>
        </div>
        <p class="text-muted text-sm mb-12">${currentNode?.grammarFocus ?? ''}</p>
        <div class="progress-bar mb-12">
          <div class="progress-bar-fill" style="width: ${totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0}%"></div>
        </div>
        <p class="text-sm text-muted mb-16">${completedCount} / ${totalLessons} lessons completed</p>
        ${(todayLesson || nextLesson) ? `
          <button class="btn btn-primary btn-full" id="start-lesson-btn">
            ${todayLesson ? "Start Today's Lesson" : 'Continue Next Lesson'}
          </button>
        ` : totalLessons === 0 ? `
          <p class="text-muted text-sm mb-12">No lessons generated yet.</p>
        ` : `
          <p class="text-muted text-sm mb-12">All lessons for this node are complete!</p>
        `}
      </div>

      <button class="btn btn-secondary btn-full mt-12" id="generate-btn">
        Generate Lessons
      </button>
      <p class="text-sm text-muted mt-8 text-center">Generates up to 7 lessons for your current level</p>
    `;

    // Event listeners
    const srsCard = screen.querySelector('#srs-card');
    if (srsCard) {
      srsCard.addEventListener('click', callbacks.onStartReview);
    }

    const startBtn = screen.querySelector('#start-lesson-btn');
    if (startBtn && (todayLesson || nextLesson)) {
      startBtn.addEventListener('click', () => {
        callbacks.onStartLesson((todayLesson ?? nextLesson)!);
      });
    }

    screen.querySelector('#generate-btn')?.addEventListener('click', () => {
      void generateLessons(profile, currentNode!, lessons.length);
    });
  }

  async function generateLessons(p: Profile, node: CurriculumNode, existingCount: number) {
    const apiKey = getApiKey();
    if (!apiKey) {
      alert('No API key found. Add one in Settings.');
      return;
    }

    const count = Math.max(0, Math.min(7, 5 - existingCount)); // up to 5 per node, max 7 new
    if (count === 0 && existingCount >= 5) {
      alert('Already have enough lessons for this node.');
      return;
    }

    const toGenerate = count === 0 ? 5 : count;
    const overlay = showGeneratingOverlay(`Generating ${toGenerate} lessons...`);

    try {
      const today = new Date();
      for (let i = 0; i < toGenerate; i++) {
        const lessonDate = new Date(today);
        lessonDate.setDate(today.getDate() + i);

        const overlay_p = overlay.querySelector('p');
        if (overlay_p) overlay_p.textContent = `Generating lesson ${i + 1} of ${toGenerate}...`;

        const lessonData = await generateLesson({
          apiKey,
          node,
          topics: p.topics,
          knownWords: p.knownWords,
          lessonNumber: existingCount + i + 1,
        });

        await db.lessons.add({
          profileId: p.id!,
          nodeId: node.id,
          scheduledDate: lessonDate.toISOString().slice(0, 10),
          text: lessonData.text,
          textTranslation: lessonData.textTranslation,
          vocabAnnotations: lessonData.vocabAnnotations,
          comprehensionQuestions: lessonData.comprehensionQuestions,
          exercises: lessonData.exercises,
          newVocab: lessonData.newVocab,
          completed: false,
        });
      }

      hideGeneratingOverlay(overlay);
      await loadAndRender();
    } catch (err) {
      hideGeneratingOverlay(overlay);
      alert(`Failed to generate lessons: ${(err as Error).message}`);
    }
  }

  void loadAndRender();
  return screen;
}
