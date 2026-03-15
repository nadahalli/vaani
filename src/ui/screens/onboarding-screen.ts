import type { AssessmentItem, CurriculumNodeId } from '../../data/types.ts';
import { assessmentBank } from '../../data/assessment-bank.ts';
import { getNextAssessmentItems } from '../../core/assessment.ts';
import { checkAnswer } from '../../core/answer-checker.ts';

const TOPIC_OPTIONS = [
  'Technology', 'Travel', 'Food & Cooking', 'Sports', 'Music',
  'Science', 'History', 'Nature', 'Business', 'Health',
  'Art & Culture', 'Daily Life', 'Education', 'Politics', 'Environment',
];

interface OnboardingCallbacks {
  onComplete: (name: string, topics: string[], assessedLevel: CurriculumNodeId) => void;
}

export function renderOnboardingScreen(callbacks: OnboardingCallbacks): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen no-nav';

  let step: 'name' | 'topics' | 'assessment' | 'result' = 'name';
  let userName = '';
  let selectedTopics: string[] = [];
  let answeredItems: { itemId: string; correct: boolean }[] = [];
  let currentItems: AssessmentItem[] = [];
  let currentItemIndex = 0;
  let assessedLevel: CurriculumNodeId | null = null;

  function render() {
    screen.innerHTML = '';
    switch (step) {
      case 'name': renderNameStep(); break;
      case 'topics': renderTopicsStep(); break;
      case 'assessment': renderAssessmentStep(); break;
      case 'result': renderResultStep(); break;
    }
  }

  function renderNameStep() {
    screen.innerHTML = `
      <div style="padding-top: 60px;">
        <h1>Willkommen!</h1>
        <p class="text-muted mb-24">Let's set up your German learning profile.</p>
        <label>What's your name?</label>
        <input type="text" id="name-input" placeholder="Your name" value="${userName}" />
        <button class="btn btn-primary btn-full mt-16" id="name-next">Continue</button>
      </div>
    `;

    const input = screen.querySelector('#name-input') as HTMLInputElement;
    const btn = screen.querySelector('#name-next')!;

    input.focus();
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') advance(); });
    btn.addEventListener('click', advance);

    function advance() {
      userName = input.value.trim();
      if (!userName) return;
      step = 'topics';
      render();
    }
  }

  function renderTopicsStep() {
    screen.innerHTML = `
      <div style="padding-top: 40px;">
        <h1>Pick your interests</h1>
        <p class="text-muted mb-16">Choose 3 or more topics. Your lessons will be about these.</p>
        <div class="chips-container" id="topic-chips"></div>
        <button class="btn btn-primary btn-full mt-24" id="topics-next" disabled>Continue</button>
      </div>
    `;

    const chipsContainer = screen.querySelector('#topic-chips')!;
    const btn = screen.querySelector('#topics-next') as HTMLButtonElement;

    for (const topic of TOPIC_OPTIONS) {
      const chip = document.createElement('span');
      chip.className = `chip${selectedTopics.includes(topic) ? ' selected' : ''}`;
      chip.textContent = topic;
      chip.addEventListener('click', () => {
        if (selectedTopics.includes(topic)) {
          selectedTopics = selectedTopics.filter((t) => t !== topic);
          chip.classList.remove('selected');
        } else {
          selectedTopics.push(topic);
          chip.classList.add('selected');
        }
        btn.disabled = selectedTopics.length < 3;
      });
      chipsContainer.appendChild(chip);
    }

    btn.disabled = selectedTopics.length < 3;
    btn.addEventListener('click', () => {
      step = 'assessment';
      // Get first batch of assessment items
      const result = getNextAssessmentItems(answeredItems);
      currentItems = result.items;
      currentItemIndex = 0;
      render();
    });
  }

  function renderAssessmentStep() {
    if (currentItemIndex >= currentItems.length) {
      // Get next batch
      const result = getNextAssessmentItems(answeredItems);
      if (result.done) {
        assessedLevel = result.placedAt;
        step = 'result';
        render();
        return;
      }
      currentItems = result.items;
      currentItemIndex = 0;
    }

    const item = currentItems[currentItemIndex];
    const totalAnswered = answeredItems.length;

    screen.innerHTML = `
      <div style="padding-top: 40px;">
        <div class="flex-between mb-16">
          <h3>Placement Test</h3>
          <span class="text-muted text-sm">${totalAnswered + 1} / ~15</span>
        </div>
        <div class="progress-bar mb-24">
          <div class="progress-bar-fill" style="width: ${Math.min(100, (totalAnswered / 15) * 100)}%"></div>
        </div>
        <div id="assessment-item"></div>
      </div>
    `;

    const container = screen.querySelector('#assessment-item')!;
    renderAssessmentItem(item, container);
  }

  function renderAssessmentItem(item: AssessmentItem, container: Element) {
    const card = document.createElement('div');
    card.className = 'exercise-card';

    if (item.type === 'mcq') {
      card.innerHTML = `
        <p class="question">${item.question}</p>
        <div class="options-list"></div>
      `;
      const optionsList = card.querySelector('.options-list')!;
      item.options?.forEach((option, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.addEventListener('click', () => {
          const correct = i === item.correctIndex;
          optionsList.querySelectorAll('.option-btn').forEach((b, j) => {
            (b as HTMLButtonElement).disabled = true;
            if (j === item.correctIndex) b.classList.add('correct');
            if (j === i && !correct) b.classList.add('wrong');
          });
          setTimeout(() => advanceAssessment(item.id, correct), 800);
        });
        optionsList.appendChild(btn);
      });
    } else if (item.type === 'cloze') {
      card.innerHTML = `
        <p class="question">${item.question.replace('___', '<span class="text-muted">____</span>')}</p>
        <input type="text" placeholder="Type your answer..." autocomplete="off" autocapitalize="off" />
        <button class="btn btn-primary btn-full mt-12">Check</button>
      `;
      const input = card.querySelector('input')!;
      const btn = card.querySelector('button')!;
      let submitted = false;

      const submit = () => {
        if (submitted) return;
        const answer = input.value.trim();
        if (!answer) return;
        submitted = true;

        const result = checkAnswer(answer, item.correctAnswer);
        input.disabled = true;
        btn.disabled = true;

        const feedback = document.createElement('div');
        feedback.className = `feedback ${result.correct ? 'correct' : 'wrong'}`;
        feedback.textContent = result.correct ? 'Correct!' : `Answer: ${item.correctAnswer}`;
        card.appendChild(feedback);

        setTimeout(() => advanceAssessment(item.id, result.correct), 1000);
      };

      btn.addEventListener('click', submit);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      setTimeout(() => input.focus(), 100);
    } else {
      // translation
      card.innerHTML = `
        <p class="question">Translate: "${item.question}"</p>
        <input type="text" placeholder="Type in German..." autocomplete="off" autocapitalize="off" />
        <button class="btn btn-primary btn-full mt-12">Check</button>
      `;
      const input = card.querySelector('input')!;
      const btn = card.querySelector('button')!;
      let submitted = false;

      const submit = () => {
        if (submitted) return;
        const answer = input.value.trim();
        if (!answer) return;
        submitted = true;

        const result = checkAnswer(answer, item.correctAnswer);
        input.disabled = true;
        btn.disabled = true;

        const feedback = document.createElement('div');
        feedback.className = `feedback ${result.correct || result.close ? 'correct' : 'wrong'}`;
        feedback.textContent = (result.correct || result.close) ? 'Correct!' : `Answer: ${item.correctAnswer}`;
        card.appendChild(feedback);

        setTimeout(() => advanceAssessment(item.id, result.correct || result.close), 1000);
      };

      btn.addEventListener('click', submit);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
      setTimeout(() => input.focus(), 100);
    }

    container.appendChild(card);
  }

  function advanceAssessment(itemId: string, correct: boolean) {
    answeredItems.push({ itemId, correct });
    currentItemIndex++;
    render();
  }

  function renderResultStep() {
    const level = assessedLevel ?? 'B1.1-1';
    const levelLabel = level.replace(/-\d$/, '');

    screen.innerHTML = `
      <div style="padding-top: 60px; text-align: center;">
        <h1>Assessment Complete</h1>
        <p class="text-muted mt-8 mb-24">Based on your answers, we'll start you at:</p>
        <div class="card" style="display: inline-block; padding: 24px 40px;">
          <div style="font-size: 2.5rem; font-weight: 700; color: var(--accent);">${levelLabel}</div>
        </div>
        <p class="text-muted mt-24 mb-24">You can always adjust this in settings.</p>
        <button class="btn btn-primary btn-full" id="start-btn">Start Learning</button>
      </div>
    `;

    screen.querySelector('#start-btn')!.addEventListener('click', () => {
      callbacks.onComplete(userName, selectedTopics, level as CurriculumNodeId);
    });
  }

  // Initialize
  void assessmentBank; // ensure import is used
  render();
  return screen;
}
