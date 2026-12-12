# M2: Job detail and apply form

## Job detail page

### Built

- `src/app/features/jobs/job-detail/`: `app-job-detail` with a required `id` input. Shows back link, title, company, location, contract type and work mode, salary, date, description, requirements, skills and a "Postuler" button.
- `src/app/core/format-salary.ts`: `formatSalary(min, max)`, shared by the card and the detail page.
- `src/app/app.config.ts`: `withComponentInputBinding()`, so the router fills `id` from the URL.
- `src/app/app.routes.ts`: lazy route `jobs/:id`.
- `docs/screenshots/job-detail-desktop.png` and `job-detail-mobile.png`.

### Why

- One `JobDetailState` value (`loading`, `notFound`, `error`, `ready`) drives the template.
- A 404 is a different case from a failing server: it shows "Offre introuvable." with a link back; other failures show an alert.
- `toObservable(id)` then `switchMap`: a new id cancels the request still running for the previous one.
- The apply button navigates to `apply` relative to the job route; the back link is always visible.
- The Figma file has no job detail frame, so the layout and the states are not compared with a frame.
- Mobile layout: one column, the card fills the width; from 768 px the content is centred, up to 48 rem wide.

### Verified

- `ng test` 95 passed, `ng lint` clean, `ng build` OK; the page is its own lazy chunk.
- In the browser with json-server: clicking a card opens its job; `/jobs/999` shows the not-found message and the back link.
- At 375 px and 1280 px: single card, readable headings and lists.
- Keyboard: Tab reaches "Retour aux offres" then "Postuler", with a visible ring.

### Concepts

`withComponentInputBinding`, `input.required`, `toObservable`, `toSignal`, `switchMap`, `HttpErrorResponse`, `RouterLink` on a button, `RouterTestingHarness`.
