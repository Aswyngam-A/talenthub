# M1: Job list

## JobService

### Built

- `src/app/core/api.ts`: `API_URL`, the json-server base URL.
- `src/app/features/jobs/job.service.ts`: `getJobs(term)` and `getById(id)`, both returning Observables.
- `src/app/features/jobs/job.service.spec.ts`: 7 tests with `HttpTestingController`.
- `src/app/app.config.ts`: `provideHttpClient()`.

### Why

- The service holds no state and never catches errors; the page owns loading, error, empty and data.
- Search runs on the server: `_where` with an `or` of `contains` on title, company and location, so the same query works against json-server and the production fake back end.
- Results are always sorted newest first with `_sort=-publishedAt`.
- Limits: accents are not ignored and tags are not searched.
- `tag.scss`: map keys quoted, so Sass no longer warns about colour names.

### Verified

- `ng test` 65 passed, `ng lint` clean, `ng build` OK.

### Concepts

`HttpClient`, `HttpParams` (immutable), `inject()`, `providedIn: 'root'`, `HttpTestingController`.

## JobCard

### Built

- `src/app/features/jobs/job-card/`: `app-job-card` with a required `job` input. Shows title, company, location, contract type and work mode as tags, salary range and publication date.
- The title is a real link to `/jobs/:id`; a CSS overlay makes the whole card clickable.

### Why

- One link per card: one tab stop and one clear name for screen readers.
- The focus ring is drawn on the card, because the overlay link fills it.
- Salary formatted with `Intl.NumberFormat('fr-FR')`, one amount when min and max are equal; date as `dd/MM/yyyy` in a `<time>` element.
- Cards in a row share a height, and the footer sticks to the bottom.

### Verified

- `ng test` 70 passed, `ng lint` clean, `ng build` OK.
- Visual check at 375 px and 1280 px: see the list page below.

### Concepts

`input.required()`, `computed()`, `RouterLink`, `DatePipe`, `Intl.NumberFormat`, `:has()`, stretched link.

## Job list page

### Built

- `src/app/features/jobs/jobs-page/`: `app-jobs-page` with a labelled search field and the list of `app-job-card`.
- `src/app/app.routes.ts`: `/` redirects to `/jobs`; `/jobs` is lazy-loaded with `loadComponent`.
- `src/app/app.routes.spec.ts`: the redirect and the lazy route.
- `docs/screenshots/job-list-desktop.png` and `job-list-mobile.png`.

### Why

- One `JobsState` value (`loading`, `error`, `ready`) drives the template, so two states can never show together; an empty `ready` list shows the empty message.
- The pipeline: `valueChanges`, `debounceTime(300)`, `startWith('')`, `distinctUntilChanged()`, `switchMap` to `getJobs`, then `toSignal`.
- `startWith('')` comes after the debounce, so the first load is immediate, and before `distinctUntilChanged()`, so clearing the field back to empty does not search again.
- `switchMap` cancels the previous request, so a slow old answer never replaces a newer one.
- `catchError` is inside `switchMap`, so one failed request does not end the stream; the next search runs.
- Loading and empty use `role="status"`, the error uses `role="alert"`.
- Mobile layout: one column on a phone, two from 768 px, three from 1100 px; content centred, up to 72 rem wide.
- The Figma file has no job list frame, so the layout and the four states are not compared with a frame.

### Verified

- `ng test` 83 passed, `ng lint` clean, `ng build` OK; the page is its own lazy chunk.
- In the browser with json-server: 6 jobs newest first; searching "lyon" sends one filtered request and shows one card; an unmatched search shows the empty message; with the server stopped the error message shows; one page load makes one request.
- At 375 px and 1280 px: 1 and 3 columns, cards of equal height in a row.
- Keyboard: Tab reaches the search field, then each card's link, with a visible ring on the card.
- No console errors with the server running.

### Concepts

`toSignal`, `FormControl.valueChanges`, `debounceTime`, `distinctUntilChanged`, `switchMap`, `catchError`, `startWith`, `@let`, `@if` / `@else if`, `@for` with `track`, `loadComponent`, `RouterTestingHarness`, CSS grid with media queries.
