import type { CurriculumNode } from './types.ts';

export const curriculum: CurriculumNode[] = [
  // ---- A2.1 ----
  {
    id: 'A2.1-1',
    level: 'A2',
    sublevel: 'A2.1',
    title: 'Present tense irregulars',
    grammarFocus: 'Present tense irregular verb conjugations (stem-vowel changes)',
    targetVocab: [
      'fahren', 'lesen', 'sprechen', 'essen', 'nehmen',
      'geben', 'sehen', 'treffen', 'helfen', 'wissen',
    ],
    prerequisite: null,
    textLength: { min: 80, max: 120 },
  },
  {
    id: 'A2.1-2',
    level: 'A2',
    sublevel: 'A2.1',
    title: 'Modal verbs',
    grammarFocus: 'Modal verb conjugation and usage with infinitive',
    targetVocab: [
      'können', 'müssen', 'wollen', 'sollen', 'dürfen', 'möchten',
    ],
    prerequisite: 'A2.1-1',
    textLength: { min: 80, max: 120 },
  },
  {
    id: 'A2.1-3',
    level: 'A2',
    sublevel: 'A2.1',
    title: 'Basic word order',
    grammarFocus: 'Inversion, time-manner-place, verb-second rule',
    targetVocab: [
      'Inversion', 'time-manner-place', 'verb-second rule',
    ],
    prerequisite: 'A2.1-2',
    textLength: { min: 80, max: 120 },
  },

  // ---- A2.2 ----
  {
    id: 'A2.2-1',
    level: 'A2',
    sublevel: 'A2.2',
    title: 'Perfekt with haben vs sein',
    grammarFocus: 'Perfekt formation: haben/sein auxiliary selection + Partizip II',
    targetVocab: [
      'gegangen', 'gefahren', 'geworden', 'geblieben',
      'passiert', 'angekommen', 'aufgestanden', 'eingeschlafen',
    ],
    prerequisite: 'A2.1-3',
    textLength: { min: 80, max: 120 },
  },
  {
    id: 'A2.2-2',
    level: 'A2',
    sublevel: 'A2.2',
    title: 'Subordinate clauses',
    grammarFocus: 'Verb-final position in subordinate clauses',
    targetVocab: [
      'weil', 'dass', 'wenn', 'obwohl', 'als', 'nachdem',
    ],
    prerequisite: 'A2.2-1',
    textLength: { min: 80, max: 120 },
  },

  // ---- B1.1 ----
  {
    id: 'B1.1-1',
    level: 'B1',
    sublevel: 'B1.1',
    title: 'Two-way prepositions',
    grammarFocus: 'Wechselpräpositionen with Akkusativ (motion) vs Dativ (location)',
    targetVocab: [
      'an', 'auf', 'hinter', 'in', 'neben',
      'über', 'unter', 'vor', 'zwischen',
    ],
    prerequisite: 'A2.2-2',
    textLength: { min: 120, max: 180 },
  },
  {
    id: 'B1.1-2',
    level: 'B1',
    sublevel: 'B1.1',
    title: 'Adjective declension',
    grammarFocus: 'Strong, weak, and mixed adjective endings',
    targetVocab: [
      'strong endings', 'weak endings', 'mixed endings',
    ],
    prerequisite: 'B1.1-1',
    textLength: { min: 120, max: 180 },
  },
  {
    id: 'B1.1-3',
    level: 'B1',
    sublevel: 'B1.1',
    title: 'Temporal connectors',
    grammarFocus: 'Temporal subordinating conjunctions and clause order',
    targetVocab: [
      'bevor', 'nachdem', 'während', 'seitdem', 'bis', 'sobald',
    ],
    prerequisite: 'B1.1-2',
    textLength: { min: 120, max: 180 },
  },

  // ---- B1.2 ----
  {
    id: 'B1.2-1',
    level: 'B1',
    sublevel: 'B1.2',
    title: 'Konjunktiv II',
    grammarFocus: 'würde + Infinitiv, hätte, wäre, könnte, sollte',
    targetVocab: [
      'würde', 'hätte', 'wäre', 'könnte', 'sollte',
    ],
    prerequisite: 'B1.1-3',
    textLength: { min: 120, max: 180 },
  },
  {
    id: 'B1.2-2',
    level: 'B1',
    sublevel: 'B1.2',
    title: 'Passive voice',
    grammarFocus: 'Vorgangspassiv (werden + Partizip II), Zustandspassiv (sein + Partizip II)',
    targetVocab: [
      'Vorgangspassiv', 'Zustandspassiv',
    ],
    prerequisite: 'B1.2-1',
    textLength: { min: 120, max: 180 },
  },
  {
    id: 'B1.2-3',
    level: 'B1',
    sublevel: 'B1.2',
    title: 'Relative clauses',
    grammarFocus: 'Relativsätze with der/die/das, wo, was',
    targetVocab: [
      'der', 'die', 'das', 'wo', 'was',
    ],
    prerequisite: 'B1.2-2',
    textLength: { min: 120, max: 180 },
  },

  // ---- B2.1 ----
  {
    id: 'B2.1-1',
    level: 'B2',
    sublevel: 'B2.1',
    title: 'Konjunktiv I (indirect speech)',
    grammarFocus: 'Konjunktiv I for reported speech: er sage, sie habe, man könne',
    targetVocab: [
      'er sage', 'sie habe', 'man könne',
    ],
    prerequisite: 'B1.2-3',
    textLength: { min: 150, max: 250 },
  },
  {
    id: 'B2.1-2',
    level: 'B2',
    sublevel: 'B2.1',
    title: 'Causal/concessive connectors',
    grammarFocus: 'Advanced causal and concessive linking words',
    targetVocab: [
      'trotzdem', 'dennoch', 'allerdings',
      'nichtsdestotrotz', 'zumal', 'insofern',
    ],
    prerequisite: 'B2.1-1',
    textLength: { min: 150, max: 250 },
  },
  {
    id: 'B2.1-3',
    level: 'B2',
    sublevel: 'B2.1',
    title: 'Nominalstil',
    grammarFocus: 'Nominalization patterns: -ung, -keit, -heit suffixes',
    targetVocab: [
      '-ung', '-keit', '-heit',
    ],
    prerequisite: 'B2.1-2',
    textLength: { min: 150, max: 250 },
  },

  // ---- B2.2 ----
  {
    id: 'B2.2-1',
    level: 'B2',
    sublevel: 'B2.2',
    title: 'Extended participial attributes',
    grammarFocus: 'Erweiterte Partizipialattribute (pre-nominal participial phrases)',
    targetVocab: [
      'erweiterte Partizipialattribute',
    ],
    prerequisite: 'B2.1-3',
    textLength: { min: 150, max: 250 },
  },
  {
    id: 'B2.2-2',
    level: 'B2',
    sublevel: 'B2.2',
    title: 'Advanced Konjunktiv II',
    grammarFocus: 'als ob / als wenn clauses, Irrealis der Vergangenheit',
    targetVocab: [
      'als ob', 'als wenn', 'Irrealis der Vergangenheit',
    ],
    prerequisite: 'B2.2-1',
    textLength: { min: 150, max: 250 },
  },
  {
    id: 'B2.2-3',
    level: 'B2',
    sublevel: 'B2.2',
    title: 'Register mastery',
    grammarFocus: 'Formal vs informal register, Amtsdeutsch, academic register',
    targetVocab: [
      'formal', 'informal', 'Amtsdeutsch', 'academic register',
    ],
    prerequisite: 'B2.2-2',
    textLength: { min: 150, max: 250 },
  },
];
