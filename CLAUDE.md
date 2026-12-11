# TalentHub

Front-end-only HR platform built with modern Angular (signals, standalone, zoneless).
Recruiters post jobs and review applications; candidates search jobs and apply; an AI assistant
helps both (mocked, no real API key).

Scope: the candidate side (list, detail, apply).

## Stack
- Angular (latest), standalone components only, no NgModules
- Signals for state, `input()` / `output()` / `model()`, `inject()`, `@if` / `@for` / `@defer`
- `ChangeDetectionStrategy.OnPush` on every component
- Reactive forms (typed, `NonNullableFormBuilder`)
- Functional guards and interceptors, lazy routes with `loadComponent`
- SCSS, design tokens as CSS variables in `src/styles.scss`
- Fake back end: json-server on port 3000 with `db.json`
- Tests: the Angular CLI default runner (`ng test`), Playwright for end-to-end later
- Lint: angular-eslint. TypeScript strict mode, no `any`

## Checks
- `ng test` (unit tests)
- `ng lint`
- `ng build`

## Production build
- The app must run online without json-server: add a fake back end as an HTTP interceptor that
  answers from the same `db.json`, enabled in the production build only.

## README (last milestone)
- One sentence on what the app does.
- Scope presented as the candidate journey: search, read, apply.
- Figma frame vs app screenshots, side by side, for each screen.
- How the design was integrated: tokens, base components, pages, decisions where the mockup
  was unclear.
- How AI was used: tests first.
- How to run it locally, and the checks.
- "Next steps": recruiter side, applications list, role guard.

## Conventions
- One folder per feature: `core/`, `shared/`, `features/jobs/`, `features/applications/`
- Components display; services fetch and hold logic. Components never call `HttpClient`.
- Shared state lives in services with private writable signals and public `asReadonly()` ones.
- Immutable updates only: `update(list => [...list, item])`, never `push`.
- Every list shows four states: loading, error, empty, data.
- Accessibility: a `<label for>` on every field, errors announced with `role="alert"`,
  visible focus.
- Progress: one file per milestone in `docs/progress/`, indexed from `progress.md`.

## Design (Figma)
- The screens follow this Figma file ("Job Finding Platform", Figma Community):
  https://www.figma.com/community/file/1245276061308375297/job-finding-platform The mockup is the reference, not a
  suggestion: match spacing, typography, colours and states.
- No UI library (no Angular Material, no PrimeNG). Every component is hand-built.
- Order of work: tokens first (CSS variables in `src/styles.scss`: colours, typography,
  spacing, radii, shadows), then base components in `shared/ui/` (button, input field, tag,
  status chip, avatar, card), then pages assembled from them.
- Each base component covers its states: default, hover, focus, disabled, error, loading, empty.
- Mobile first. Mobile layout choices are recorded in the milestone's progress file.
- For each finished screen, save a screenshot in `docs/screenshots/` next to the Figma frame
  export, for the README.

## AI
- All AI calls go through an abstract `AiService` with a `MockAiService` implementation,
  provided in `app.config.ts` with `useClass`.
- Never put an API key or a real LLM call in the front end. A real implementation would call
  our back end.

## Milestones

| # | Milestone | Concepts |
|---|---|---|
| M0 | Setup: project, lint, json-server with db.json, models, progress.md | CLI, standalone, strict TS |
| D1 | Tokens from Figma in styles.scss + base components: button, input field, tag, card | CSS variables, :host, input/output, states |
| M1 | Job list: JobService (+ test), JobCard, list page with search, four states | HttpClient, interceptor, signals, RxJS search, @for |
| M2 | Job detail: lazy routes, `:id` as input, apply form with validation (+ test) | Router, withComponentInputBinding, reactive forms |
| M3 | AI: "Ce poste est-il fait pour moi ?" match score via AiService mock, in @defer | Abstract service + useClass, @defer |
| M4 | Production fake back end (interceptor answering from db.json) + README as described above | Interceptors, environments |

Later: recruiter side (post a job, applications list, roleGuard, ApplicationStore).
