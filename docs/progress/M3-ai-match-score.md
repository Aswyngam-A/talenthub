# M3: AI match score

## Built

- `src/app/core/ai/ai.service.ts`: abstract `AiService` with `matchJob(job, resumeText)` returning a `MatchResult` (score, matched skills, missing skills, summary).
- `src/app/core/ai/mock-ai.service.ts`: `MockAiService`, a keyword match between the job's skills and the resume text, answering after a short delay.
- `src/app/app.config.ts`: `{ provide: AiService, useClass: MockAiService }`.
- `src/app/features/jobs/job-match/`: `app-job-match` with a required `job` input. The candidate uploads a `.txt` or `.md` resume; the component shows the analysis, then the score, a progress bar, the summary and the matched and missing skills.
- `src/app/features/jobs/job-detail/`: a `@defer (on interaction)` block with the button "Ce poste est-il fait pour moi ?" as placeholder; the match component is its own lazy chunk.
- `docs/screenshots/job-match-desktop.png` and `job-match-mobile.png`.

## Why

- Components depend on the abstract class, so a real back-end implementation replaces the mock by changing one provider line; no API key or LLM call exists in the front end.
- The score is the share of the job's skills (tags) found in the resume, matched as whole words and case-insensitively, so "Java" does not match "JavaScript" and skills like "C#" or ".NET" work.
- Only plain text is accepted: reading a PDF or Word file needs a parsing library or a back end. Other formats get an explicit message.
- One `MatchState` value (`idle`, `analyzing`, `invalidFile`, `error`, `done`) drives the template. `toObservable(file)` then `switchMap` cancels the analysis of a replaced file, so a late answer never overwrites a newer one.
- `@defer (on interaction)` keeps the component and its code out of the first load of the page; the placeholder button is the interaction target.
- The Figma file has no job screens, so there is no frame to compare; the block reuses the tokens, tags and card styling.
- Mobile layout: the block fills the card width, the skills wrap.

## Verified

- `ng test` 150 passed, `ng lint` clean, `ng build` OK; `job-match` is its own lazy chunk.
- In the browser with json-server: the button loads the block, a text resume gives a score with matched and missing skills, a PDF gets the unsupported-format alert.
- At 375 px and 1280 px: the block fits the card, no horizontal scroll.
- Keyboard: Tab reaches the button with a visible ring, Enter opens the block, the next Tab lands on the file field.

## Concepts

Abstract class as injection token, `useClass`, `@defer` with `on interaction` and `@placeholder`, `input.required`, `toObservable`, `toSignal`, `switchMap`, `File.text()`, whole-word matching with Unicode regex.
