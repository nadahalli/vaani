# Vaani

German B1→B2 learning PWA. Comprehensible input, spaced repetition, forced production. ~10 minutes a day.

Not Duolingo.

## How it works

1. **Onboarding:** Pick your topics, take a placement test (A2.1 through B2.2), get your starting level.
2. **Generate lessons:** One button, one API call per lesson (Claude Haiku, ~$0.01/week). Generates up to 7 lessons targeting your current curriculum node.
3. **Daily lesson (~10 min):**
   - SRS review (2-3 min): cloze cards, self-rate Again/Hard/Good
   - Reading (3-4 min): 150-250 word German text on your topics, tap words for translation, comprehension MCQs
   - Production (3-4 min): cloze, EN→DE translation, word reorder, grammar MCQ

Lessons are stored offline in IndexedDB. After the first load and lesson generation, everything works without network.

## Setup

Share the app URL with your API key in the fragment:

```
https://nadahalli.github.io/vaani/#key=sk-ant-YOUR-KEY
```

The key gets stored in localStorage and the fragment is stripped. Each device/browser gets its own profile.

## Stack

Vite + TypeScript + Dexie (IndexedDB) + vite-plugin-pwa. No framework. Direct browser fetch to the Anthropic API with `anthropic-dangerous-direct-browser-access`.

## Curriculum

18 nodes from A2.1 through B2.2:

| Level | Focus areas |
|-------|------------|
| A2.1 | Present tense irregulars, modal verbs, word order |
| A2.2 | Perfekt (haben/sein), subordinate clauses |
| B1.1 | Two-way prepositions, adjective declension, temporal connectors |
| B1.2 | Konjunktiv II, passive voice, relative clauses |
| B2.1 | Konjunktiv I, causal/concessive connectors, Nominalstil |
| B2.2 | Extended participial attributes, advanced Konjunktiv II, register mastery |

## Dev

```bash
npm install
npm run dev      # dev server
npm test         # 27 tests across 4 files
npm run build    # production build
```

## Deploy

```bash
npm run build
npx gh-pages -d dist
```
