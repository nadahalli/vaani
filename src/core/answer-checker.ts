import type { SrsQuality } from '../data/types.ts';

interface CheckOptions {
  acceptUmlautSubstitution?: boolean;
  caseSensitive?: boolean;
}

interface CheckResult {
  correct: boolean;
  close: boolean;
  quality: SrsQuality;
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0) as number[]);

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }

  return dp[m][n];
}

const umlautMap: [string, string][] = [
  ['ae', '\u00e4'],
  ['oe', '\u00f6'],
  ['ue', '\u00fc'],
  ['AE', '\u00c4'],
  ['OE', '\u00d6'],
  ['UE', '\u00dc'],
];

function normalizeUmlauts(s: string): string {
  let result = s;
  for (const [digraph, umlaut] of umlautMap) {
    result = result.replaceAll(digraph, umlaut);
  }
  return result;
}

export function checkAnswer(
  userAnswer: string,
  correctAnswer: string,
  options?: CheckOptions,
): CheckResult {
  const acceptUmlaut = options?.acceptUmlautSubstitution ?? true;
  const caseSensitive = options?.caseSensitive ?? false;

  let user = userAnswer.normalize('NFC').trim();
  let correct = correctAnswer.normalize('NFC').trim();

  if (acceptUmlaut) {
    user = normalizeUmlauts(user);
    correct = normalizeUmlauts(correct);
  }

  if (!caseSensitive) {
    user = user.toLowerCase();
    correct = correct.toLowerCase();
  }

  if (user === correct) {
    return { correct: true, close: false, quality: 5 };
  }

  if (levenshtein(user, correct) <= 1) {
    return { correct: false, close: true, quality: 4 };
  }

  return { correct: false, close: false, quality: 1 };
}
