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
