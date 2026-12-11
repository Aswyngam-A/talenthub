# M0: Setup

## Built

- Angular 22 project: SCSS, no SSR, strict TypeScript and templates, zoneless.
- angular-eslint, plus rules for OnPush, no `any` and no `console.log`.
- json-server 1.0.0-beta.15 (`npm run api`, port 3000) serving `db.json`: 6 French jobs, 1 application.
- `core/models.ts`: `Job`, `Application`, `NewApplication`, `ContractType`, `WorkMode`.
- App shell: a single `<main>` with the router outlet.

## Why

- String ids, because json-server generates them.
- `as const` lists double as union types and runtime values.
- `readonly` fields, to match immutable updates.
- Salaries are numbers and dates are ISO strings, formatted in templates.

## Verified

- `models.spec.ts` checks `db.json` against the models; `app.spec.ts` checks the shell.
- `ng test` 7 passed, `ng lint` clean, `ng build` OK (191.5 kB).
- json-server returns the jobs on `/jobs` and `/jobs/3`.

## Concepts

Angular CLI, standalone components, zoneless, OnPush, strict TypeScript, angular-eslint, Vitest, `as const`, `Omit`.
