# Lexicon

A chapter-by-chapter vocabulary studio for 300 advanced words across 30 chapters. Each chapter holds ten words, with plain-English meanings, pronunciation, a memory hook, everyday examples, synonyms, antonyms, related forms, and a prompt to write your own sentence.

Lexicon is a static React + Vite app. It has no backend, no accounts, and no tracking. Progress, quiz scores, saved words, and written sentences live in the browser's `localStorage`.

## Features

- **Dashboard** with overall progress, word of the day, a continue card, and a review queue preview.
- **Chapter library** with search across words and meanings, plus progress filters.
- **Word list** for each chapter. Open any word to see full notes, hear it read aloud, set mastery, bookmark it, and write your own sentence.
- **Flashcards** with self-rating: “Still learning” sends a word to the review queue; “Got it” marks it mastered.
- **Quizzes** with three question types: find the word, find the meaning, and fill in the blank. Finish a round to see results and retry missed words.
- **Review queue** with tricky words sorted by misses, plus a mixed review of ten random words.
- **Saved words** notebook with search.
- Progress stored locally in the browser. Nothing is uploaded.

## Run locally

Requires Node.js 24 (the validator imports the TypeScript data files directly).

```bash
npm install
npm run dev
```

Open the local URL that Vite prints.

```bash
npm run validate:data   # checks 30 chapters, 300 unique words, required fields, cloze examples
npm run build           # typecheck + production build into dist/
npm run preview         # preview the production build
```

## Deploy to GitHub Pages

The repository includes `.github/workflows/deploy.yml`.

1. Create a GitHub repository and push this project to the `main` branch.
2. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow validates the data, builds the site, and publishes `dist/` on every push to `main`.
4. The site will be available at `https://<username>.github.io/<repository>/`.

`vite.config.ts` uses `base: './'`, so the build works at a repository subpath or on a custom domain. Routing uses URL hashes, so page refreshes work on GitHub Pages without extra rewrite rules.

## Project layout

```text
src/
  data/
    types.ts              Word and chapter types
    chapters-01-10.ts     Chapters 1–10
    chapters-11-20.ts     Chapters 11–20
    chapters-21-30.ts     Chapters 21–30
    index.ts              Combined data and helpers
  lib/
    progress.tsx          Local progress store and statistics
    quiz.ts               Quiz question generator
    format.ts             Small formatting and speech helpers
  components/             Sidebar, flashcards, quiz runner, word notes, progress ring
  pages/                  Dashboard, chapters, chapter, review, saved
  styles/                 Small focused stylesheets
scripts/
  validate-data.mjs       Data integrity checks
```

## Word notes

The Chapter 24 list includes **guile** and **tirade** (the scanned source text was blurry). The chapter lists are kept in `scripts/validate-data.mjs` as a fixed checklist so missing or misspelled words are caught.

To add chapters, update the chapter data files, the expected list in the validator, and `TOTAL_CHAPTERS` usage in the UI will follow the data automatically. The dashboard counts derive from the data length.
