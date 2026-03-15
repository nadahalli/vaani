import type { Lesson, SrsItem, SrsQuality, ExerciseResult } from '../../data/types.ts';
import { renderSrsCard } from '../components/srs-card.ts';
import { renderTextReader } from '../components/text-reader.ts';
import { renderExerciseCard } from '../components/exercise-card.ts';
import { calculateSrs } from '../../core/srs.ts';
import { db } from '../../data/db.ts';
import { SrsState } from '../../state/srs-state.ts';

interface LessonCallbacks {
  onComplete: (lesson: Lesson, results: ExerciseResult[]) => void;
  onExit: () => void;
}

export function renderLessonScreen(
  lesson: Lesson,
  srsItems: SrsItem[],
  callbacks: LessonCallbacks,
): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen no-nav';

  let phase: 'review' | 'input' | 'production' = srsItems.length > 0 ? 'review' : 'input';
  let reviewIndex = 0;
  let comprehensionIndex = 0;
  let exerciseIndex = 0;
  const results: ExerciseResult[] = [];
  let comprehensionDone = false;

  function render() {
    screen.innerHTML = '';

    // Phase indicator
    const phaseIndicator = document.createElement('div');
    phaseIndicator.className = 'phase-indicator';
    const phases: ('review' | 'input' | 'production')[] = srsItems.length > 0
      ? ['review', 'input', 'production']
      : ['input', 'production'];

    for (const p of phases) {
      const dot = document.createElement('div');
      dot.className = 'phase-dot';
      if (p === phase) dot.classList.add('active');
      else if (phases.indexOf(p) < phases.indexOf(phase)) dot.classList.add('done');
      phaseIndicator.appendChild(dot);
    }
    screen.appendChild(phaseIndicator);

    // Exit button
    const exitBtn = document.createElement('button');
    exitBtn.className = 'btn btn-ghost';
    exitBtn.textContent = 'Exit';
    exitBtn.style.position = 'absolute';
    exitBtn.style.top = '12px';
    exitBtn.style.right = '12px';
    exitBtn.addEventListener('click', callbacks.onExit);
    screen.appendChild(exitBtn);

    switch (phase) {
      case 'review': renderReviewPhase(); break;
      case 'input': renderInputPhase(); break;
      case 'production': renderProductionPhase(); break;
    }
  }

  function renderReviewPhase() {
    if (reviewIndex >= srsItems.length) {
      phase = 'input';
      render();
      return;
    }

    const header = document.createElement('h2');
    header.textContent = `Review (${reviewIndex + 1}/${srsItems.length})`;
    header.className = 'mb-16';
    screen.appendChild(header);

    const item = srsItems[reviewIndex];
    const card = renderSrsCard(item, async (quality: SrsQuality) => {
      // Update SRS item in DB
      const updates = calculateSrs(item, quality);
      await db.srsItems.update(item.id!, updates);
      reviewIndex++;
      render();
    });
    screen.appendChild(card);
  }

  function renderInputPhase() {
    const header = document.createElement('h2');
    header.textContent = 'Read & Understand';
    header.className = 'mb-16';
    screen.appendChild(header);

    if (!comprehensionDone) {
      // Show text
      const textCard = document.createElement('div');
      textCard.className = 'card mb-16';
      textCard.appendChild(renderTextReader(lesson.text, lesson.vocabAnnotations));
      screen.appendChild(textCard);

      // Show current comprehension question
      if (comprehensionIndex < lesson.comprehensionQuestions.length) {
        const q = lesson.comprehensionQuestions[comprehensionIndex];
        const qCard = document.createElement('div');
        qCard.className = 'exercise-card';
        qCard.innerHTML = `<p class="question">${q.question}</p><div class="options-list"></div>`;

        const optionsList = qCard.querySelector('.options-list')!;
        let answered = false;

        q.options.forEach((option, i) => {
          const btn = document.createElement('button');
          btn.className = 'option-btn';
          btn.textContent = option;
          btn.addEventListener('click', () => {
            if (answered) return;
            answered = true;
            const correct = i === q.correctIndex;

            optionsList.querySelectorAll('.option-btn').forEach((b, j) => {
              (b as HTMLButtonElement).disabled = true;
              if (j === q.correctIndex) b.classList.add('correct');
              if (j === i && !correct) b.classList.add('wrong');
            });

            results.push({ correct, quality: correct ? 5 : 1, userAnswer: option });
            setTimeout(() => {
              comprehensionIndex++;
              if (comprehensionIndex >= lesson.comprehensionQuestions.length) {
                comprehensionDone = true;
              }
              render();
            }, 800);
          });
          optionsList.appendChild(btn);
        });

        screen.appendChild(qCard);
      }
    } else {
      // Show translation and continue button
      const textCard = document.createElement('div');
      textCard.className = 'card mb-16';
      textCard.appendChild(renderTextReader(lesson.text, lesson.vocabAnnotations));

      const translation = document.createElement('p');
      translation.className = 'text-muted text-sm mt-12';
      translation.style.borderTop = '1px solid rgba(255,255,255,0.06)';
      translation.style.paddingTop = '12px';
      translation.textContent = lesson.textTranslation;
      textCard.appendChild(translation);
      screen.appendChild(textCard);

      const continueBtn = document.createElement('button');
      continueBtn.className = 'btn btn-primary btn-full';
      continueBtn.textContent = 'Continue to Exercises';
      continueBtn.addEventListener('click', () => {
        phase = 'production';
        render();
      });
      screen.appendChild(continueBtn);
    }
  }

  function renderProductionPhase() {
    if (exerciseIndex >= lesson.exercises.length) {
      renderCompletion();
      return;
    }

    const header = document.createElement('h2');
    header.textContent = `Exercise ${exerciseIndex + 1}/${lesson.exercises.length}`;
    header.className = 'mb-16';
    screen.appendChild(header);

    const exercise = lesson.exercises[exerciseIndex];
    const card = renderExerciseCard(exercise, (result: ExerciseResult) => {
      results.push(result);
      exerciseIndex++;
      render();
    });
    screen.appendChild(card);
  }

  function renderCompletion() {
    const correct = results.filter((r) => r.correct).length;
    const total = results.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    screen.innerHTML = `
      <div style="padding-top: 60px; text-align: center;">
        <h1>Lesson Complete!</h1>
        <div class="card mt-24" style="display: inline-block; padding: 32px;">
          <div style="font-size: 3rem; font-weight: 700; color: var(--accent);">${percentage}%</div>
          <p class="text-muted mt-8">${correct} / ${total} correct</p>
        </div>
        <div class="card mt-16">
          <h3 class="mb-8">New Vocabulary</h3>
          ${lesson.newVocab.map((v) => `
            <div class="stat-row">
              <span><strong>${v.lemma}</strong> <span class="text-muted text-sm">${v.example}</span></span>
              <span class="text-muted text-sm">${v.translation}</span>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-primary btn-full mt-24" id="finish-btn">Done</button>
      </div>
    `;

    screen.querySelector('#finish-btn')!.addEventListener('click', async () => {
      // Mark lesson complete
      await db.lessons.update(lesson.id!, { completed: true, completedAt: Date.now() });

      // Create SRS items for new vocab
      const srsState = new SrsState();
      await srsState.createItemsFromLesson(lesson.profileId, lesson.newVocab);

      // Update known words in profile
      const profile = await db.profiles.get(lesson.profileId);
      if (profile) {
        const newWords = lesson.newVocab.map((v) => v.lemma);
        const knownWords = [...new Set([...profile.knownWords, ...newWords])];
        await db.profiles.update(profile.id!, { knownWords });
      }

      callbacks.onComplete(lesson, results);
    });
  }

  render();
  return screen;
}
