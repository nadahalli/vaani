import type { Exercise, ExerciseResult } from '../../data/types.ts';
import { checkAnswer } from '../../core/answer-checker.ts';

export function renderExerciseCard(
  exercise: Exercise,
  onSubmit: (result: ExerciseResult) => void,
): HTMLElement {
  switch (exercise.type) {
    case 'cloze': return renderCloze(exercise, onSubmit);
    case 'translation': return renderTranslation(exercise, onSubmit);
    case 'reorder': return renderReorder(exercise, onSubmit);
    case 'mcq': return renderMcq(exercise, onSubmit);
  }
}

function renderCloze(
  exercise: { type: 'cloze'; sentence: string; answer: string; hint?: string },
  onSubmit: (result: ExerciseResult) => void,
): HTMLElement {
  const card = document.createElement('div');
  card.className = 'exercise-card';

  const parts = exercise.sentence.split('___');
  const questionHtml = parts.join('<span class="text-muted">____</span>');

  card.innerHTML = `
    <h3>Fill in the blank</h3>
    <p class="question">${questionHtml}</p>
    ${exercise.hint ? `<p class="text-sm text-muted mb-8">Hint: ${exercise.hint}</p>` : ''}
    <input type="text" placeholder="Type your answer..." autocomplete="off" autocapitalize="off" />
    <button class="btn btn-primary btn-full mt-12">Check</button>
  `;

  const input = card.querySelector('input')!;
  const btn = card.querySelector('button')!;
  let submitted = false;

  const submit = () => {
    if (submitted) return;
    const userAnswer = input.value.trim();
    if (!userAnswer) return;
    submitted = true;

    const result = checkAnswer(userAnswer, exercise.answer);
    input.disabled = true;
    btn.disabled = true;

    const feedback = document.createElement('div');
    if (result.correct) {
      feedback.className = 'feedback correct';
      feedback.textContent = 'Correct!';
    } else if (result.close) {
      feedback.className = 'feedback close';
      feedback.textContent = `Close! The answer is: ${exercise.answer}`;
    } else {
      feedback.className = 'feedback wrong';
      feedback.textContent = `The answer is: ${exercise.answer}`;
    }
    card.appendChild(feedback);

    setTimeout(() => onSubmit({ correct: result.correct, quality: result.quality, userAnswer }), 1200);
  };

  btn.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  return card;
}

function renderTranslation(
  exercise: { type: 'translation'; english: string; answer: string; acceptableAlternatives?: string[] },
  onSubmit: (result: ExerciseResult) => void,
): HTMLElement {
  const card = document.createElement('div');
  card.className = 'exercise-card';

  card.innerHTML = `
    <h3>Translate to German</h3>
    <p class="question">${exercise.english}</p>
    <input type="text" placeholder="Type in German..." autocomplete="off" autocapitalize="off" />
    <button class="btn btn-primary btn-full mt-12">Check</button>
  `;

  const input = card.querySelector('input')!;
  const btn = card.querySelector('button')!;
  let submitted = false;

  const submit = () => {
    if (submitted) return;
    const userAnswer = input.value.trim();
    if (!userAnswer) return;
    submitted = true;

    // Check against main answer and alternatives
    let bestResult = checkAnswer(userAnswer, exercise.answer);
    if (!bestResult.correct && exercise.acceptableAlternatives) {
      for (const alt of exercise.acceptableAlternatives) {
        const altResult = checkAnswer(userAnswer, alt);
        if (altResult.correct || (altResult.close && !bestResult.close)) {
          bestResult = altResult;
          if (bestResult.correct) break;
        }
      }
    }

    input.disabled = true;
    btn.disabled = true;

    const feedback = document.createElement('div');
    if (bestResult.correct) {
      feedback.className = 'feedback correct';
      feedback.textContent = 'Correct!';
    } else if (bestResult.close) {
      feedback.className = 'feedback close';
      feedback.textContent = `Close! Expected: ${exercise.answer}`;
    } else {
      feedback.className = 'feedback wrong';
      feedback.textContent = `Expected: ${exercise.answer}`;
    }
    card.appendChild(feedback);

    setTimeout(() => onSubmit({ correct: bestResult.correct, quality: bestResult.quality, userAnswer }), 1200);
  };

  btn.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  return card;
}

function renderReorder(
  exercise: { type: 'reorder'; words: string[]; answer: string },
  onSubmit: (result: ExerciseResult) => void,
): HTMLElement {
  const card = document.createElement('div');
  card.className = 'exercise-card';

  const placed: string[] = [];
  const usedIndices = new Set<number>();

  card.innerHTML = `
    <h3>Put the words in order</h3>
    <div class="sentence-build"></div>
    <div class="word-bank"></div>
    <button class="btn btn-primary btn-full mt-12">Check</button>
  `;

  const sentenceBuild = card.querySelector('.sentence-build')!;
  const wordBank = card.querySelector('.word-bank')!;
  const btn = card.querySelector('button')!;
  let submitted = false;

  function render() {
    // Render word bank
    wordBank.innerHTML = '';
    exercise.words.forEach((word, i) => {
      const chip = document.createElement('span');
      chip.className = `word-chip${usedIndices.has(i) ? ' used' : ''}`;
      chip.textContent = word;
      chip.addEventListener('click', () => {
        if (submitted || usedIndices.has(i)) return;
        placed.push(word);
        usedIndices.add(i);
        render();
      });
      wordBank.appendChild(chip);
    });

    // Render sentence build area
    sentenceBuild.innerHTML = '';
    placed.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'placed-word';
      span.textContent = word;
      span.addEventListener('click', () => {
        if (submitted) return;
        // Find the original index to un-use it
        const originalIndex = exercise.words.findIndex((w, idx) => w === word && usedIndices.has(idx));
        if (originalIndex >= 0) usedIndices.delete(originalIndex);
        placed.splice(i, 1);
        render();
      });
      sentenceBuild.appendChild(span);
    });

    if (placed.length === 0) {
      sentenceBuild.innerHTML = '<span class="text-muted text-sm">Tap words to build the sentence</span>';
    }
  }

  render();

  btn.addEventListener('click', () => {
    if (submitted || placed.length === 0) return;
    submitted = true;

    const userAnswer = placed.join(' ');
    const result = checkAnswer(userAnswer, exercise.answer, { caseSensitive: false });

    const feedback = document.createElement('div');
    if (result.correct) {
      feedback.className = 'feedback correct';
      feedback.textContent = 'Correct!';
    } else {
      feedback.className = 'feedback wrong';
      feedback.textContent = `Expected: ${exercise.answer}`;
    }
    card.appendChild(feedback);

    setTimeout(() => onSubmit({ correct: result.correct, quality: result.quality, userAnswer }), 1200);
  });

  return card;
}

function renderMcq(
  exercise: { type: 'mcq'; question: string; options: string[]; correctIndex: number },
  onSubmit: (result: ExerciseResult) => void,
): HTMLElement {
  const card = document.createElement('div');
  card.className = 'exercise-card';

  card.innerHTML = `
    <h3>Choose the correct answer</h3>
    <p class="question">${exercise.question}</p>
    <div class="options-list"></div>
  `;

  const optionsList = card.querySelector('.options-list')!;
  let submitted = false;

  exercise.options.forEach((option, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = option;
    btn.addEventListener('click', () => {
      if (submitted) return;
      submitted = true;

      const correct = i === exercise.correctIndex;

      // Disable all and highlight
      optionsList.querySelectorAll('.option-btn').forEach((b, j) => {
        (b as HTMLButtonElement).disabled = true;
        if (j === exercise.correctIndex) b.classList.add('correct');
        if (j === i && !correct) b.classList.add('wrong');
      });

      const quality = correct ? 5 : 1;
      setTimeout(() => onSubmit({ correct, quality: quality as 1 | 5, userAnswer: option }), 1000);
    });
    optionsList.appendChild(btn);
  });

  return card;
}
