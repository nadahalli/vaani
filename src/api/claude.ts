import type { CurriculumNode, VocabAnnotation, ComprehensionQuestion, Exercise, NewVocabItem } from '../data/types.ts';

export class GenerateLessonError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'GenerateLessonError';
    this.statusCode = statusCode;
  }
}

interface GenerateLessonParams {
  apiKey: string;
  node: CurriculumNode;
  topics: string[];
  knownWords: string[];
  lessonNumber: number;
}

interface LessonPayload {
  nodeId: string;
  text: string;
  textTranslation: string;
  vocabAnnotations: VocabAnnotation[];
  comprehensionQuestions: ComprehensionQuestion[];
  exercises: Exercise[];
  newVocab: NewVocabItem[];
}

const JSON_SCHEMA = `{
  "nodeId": "<string: the curriculum node ID>",
  "text": "<string: the German reading text>",
  "textTranslation": "<string: English translation of the text>",
  "vocabAnnotations": [
    { "word": "<surface form>", "lemma": "<dictionary form>", "translation": "<English>" }
  ],
  "comprehensionQuestions": [
    { "question": "<German question about the text>", "options": ["<4 German options>"], "correctIndex": <0-3> }
  ],
  "exercises": [
    { "type": "cloze", "sentence": "<German sentence with ___ for blank>", "answer": "<missing word>", "hint": "<optional hint>" },
    { "type": "translation", "english": "<English sentence>", "answer": "<German translation>", "acceptableAlternatives": ["<other valid translations>"] },
    { "type": "reorder", "words": ["<shuffled>", "<words>"], "answer": "<correct German sentence>" },
    { "type": "mcq", "question": "<grammar question in German>", "options": ["<4 options>"], "correctIndex": <0-3> }
  ],
  "newVocab": [
    { "lemma": "<dictionary form>", "example": "<example sentence using the word>", "translation": "<English>" }
  ]
}`;

function buildSystemPrompt(params: GenerateLessonParams): string {
  const { node, topics, knownWords, lessonNumber } = params;
  const { min, max } = node.textLength;

  return `You are a German language teaching assistant. Generate a lesson for CEFR level ${node.level} (${node.sublevel}), lesson ${lessonNumber} in the sequence.

TASK: Create a complete German lesson following these specifications exactly.

READING TEXT:
- Write a German text of ${min}-${max} words about one of these topics: ${topics.join(', ')}
- Grammar focus: ${node.grammarFocus}
- The text should naturally incorporate the target grammar and vocabulary
- Include 5-8 target vocabulary items from: ${node.targetVocab.join(', ')}
- Provide an accurate English translation of the full text

VOCAB ANNOTATIONS:
- Annotate 8-12 words from the text that a ${node.level}-level learner might not know
- Each annotation needs the surface form (as it appears in text), lemma (dictionary form), and English translation

COMPREHENSION QUESTIONS:
- Generate 2-3 multiple-choice questions about the text content
- Questions should be in German
- Each question has exactly 4 options in German, with correctIndex (0-3) indicating the right answer

EXERCISES (generate 5-8 total, mixed types):
- Cloze (2-3): A German sentence with ___ replacing a key word. The answer is the missing word. Optionally include a hint.
- Translation EN to DE (1-2): An English sentence to translate into German. Include the primary answer and any acceptable alternatives.
- Word reorder (1-2): Provide shuffled German words. The answer is the correctly ordered sentence. Make sure the shuffled order differs from the correct order.
- MCQ grammar (1-2): A grammar question in German with 4 options and correctIndex.

NEW VOCABULARY:
- List 5-8 new vocabulary items introduced in this lesson
- Each needs: lemma, an example sentence using that word, and English translation
${knownWords.length > 0 ? `- The student already knows these words, so do NOT include them as new vocabulary: ${knownWords.join(', ')}` : ''}

RESPONSE FORMAT:
Return ONLY valid JSON (no markdown, no code fences, no extra text). The JSON must match this schema:
${JSON_SCHEMA}

Set "nodeId" to "${node.id}".`;
}

export async function generateLesson(params: GenerateLessonParams): Promise<LessonPayload> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': params.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      system: buildSystemPrompt(params),
      messages: [
        {
          role: 'user',
          content: `Generate lesson ${params.lessonNumber} for the "${params.node.title}" unit. Topic preference: ${params.topics.join(', ')}.`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new GenerateLessonError(
      `API request failed (${response.status}): ${body}`,
      response.status,
    );
  }

  const data = await response.json();

  const textBlock = data.content?.find((b: { type: string }) => b.type === 'text');
  if (!textBlock?.text) {
    throw new GenerateLessonError('No text content in API response');
  }

  let parsed: LessonPayload;
  try {
    parsed = JSON.parse(textBlock.text);
  } catch {
    // Try extracting JSON from markdown code fences
    const jsonMatch = textBlock.text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[1]);
    } else {
      throw new GenerateLessonError('Failed to parse JSON from API response');
    }
  }

  return parsed;
}
