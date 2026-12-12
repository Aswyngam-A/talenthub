# M2: Job detail and apply form

## Job detail page

### Built

- `src/app/features/jobs/job-detail/`: `app-job-detail` with a required `id` input. Shows back link, title, company, location, contract type and work mode, salary, date, description, requirements, skills and a "Postuler" button.
- `src/app/core/format-salary.ts`: `formatSalary(min, max)`, shared by the card and the detail page.
- `src/app/app.config.ts`: `withComponentInputBinding()`, so the router fills `id` from the URL.
- `src/app/app.routes.ts`: lazy route `jobs/:id`.
- `docs/screenshots/job-detail-desktop.png` and `job-detail-mobile.png`.

### Why

- One `JobState` value (`loading`, `notFound`, `error`, `ready`, in `features/jobs/job-state.ts`) drives the template; `loadJob` turns a job request into that stream and is shared with the apply page.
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

## Apply form

### Built

- `src/app/features/applications/application.service.ts`: `create(application)` POSTs a `NewApplication` to `/applications` and returns the saved `Application`.
- `src/app/features/applications/apply-page/`: `app-apply-page` with a required `id` input. Loads the job for a title and company recap, then shows a typed reactive form: full name, email, cover letter.
- `src/app/features/jobs/job-state.ts`: `JobState` and `loadJob`, extracted from the detail page so both pages share them.
- `src/app/shared/ui/input-field/`: new `multiline` input that renders a `<textarea>` with the same label, error and focus styling.
- `src/app/app.routes.ts`: lazy route `jobs/:id/apply`.
- `docs/screenshots/apply-desktop.png` and `apply-mobile.png` (form after submitting it empty).

### Why

- Separate route, so the "Postuler" button has a real destination and the form can be linked.
- `NonNullableFormBuilder`: every control is a `string`, so `getRawValue()` is already the shape `NewApplication` needs.
- Rules: name required; email required and valid format; cover letter required, at least 20 characters (named constant).
- An error shows only once the field is touched; submitting an invalid form marks every control touched so all errors appear together. Messages come from one lookup object, one per field and validator.
- `submitState` (`idle`, `sending`, `sent`, `failed`) is one signal: the button is disabled with `aria-busy` while sending and a second submit is ignored; on failure the form keeps what was typed and shows an alert; on success the form is replaced by a confirmation.
- `novalidate` on the form so the browser's own bubbles do not hide the messages.
- Mobile layout: one column, the card fills the width; from 768 px the content is centred, up to 40 rem wide.
- The Figma file has no apply frame, so the layout and the states are not compared with a frame.

### Verified

- `ng test` 126 passed (22 for the apply page, 2 for the service, 5 new for the textarea), `ng lint` clean, `ng build` OK; the page is its own lazy chunk.
- In the browser with json-server: empty submit shows the three errors; an invalid email and a short letter show their own messages and clear once fixed; a valid submit saves the application with an id and shows the confirmation.
- At 375 px and 1280 px: single column, fields full width, no horizontal scroll.
- Keyboard: Tab goes back link, name, email, letter, button; Enter submits; focus ring visible on every stop.
- Browser console: no errors or warnings.

### Concepts

Typed reactive forms, `NonNullableFormBuilder`, `Validators`, `control.errors`, `markAllAsTouched`, `ControlValueAccessor` reuse, a signal for the sending state, `subscribe({ next, error })`.
