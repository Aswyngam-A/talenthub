# M4: Production fake back end and README

## Built

- `src/app/core/fake-backend/fake-backend.interceptor.ts`: `fakeBackendInterceptor`, an HTTP interceptor that answers the calls meant for json-server from `db.json`: `GET /jobs` (search with `_where`, ordering with `_sort`), `GET /jobs/:id` (404 when unknown) and `POST /applications` (201 with a new id). Other routes get a 404 and requests to other hosts pass through.
- `src/environments/`: `environment.ts` (no interceptor), `environment.production.ts` (the fake back end) and `environment.model.ts` (their shared type).
- `angular.json`: `fileReplacements` in the production configuration swaps `environment.ts` for `environment.production.ts`.
- `src/app/app.config.ts`: `provideHttpClient(withInterceptors(environment.interceptors))`.
- `tsconfig.json`: `resolveJsonModule`, so `db.json` can be imported.
- `README.md`: what the app does, the candidate journey, screenshots, Figma and the app, how the design was integrated, how AI was used, how to run it and the checks, next steps.

## Why

- `db.json` stays the single source of data: json-server serves it in development, the interceptor bundles it in production.
- Choosing the interceptor in the environment file means the development bundle contains neither the interceptor nor the data, and no `if (production)` exists in the code.
- The interceptor reproduces json-server's behaviour that the app relies on (case-insensitive `contains`, descending sort with `-`, 404 for an unknown id), so the services and pages are identical in both builds.
- A 300 ms delay keeps the loading states visible, as with a network.
- Applications are not stored: the candidate side never reads them back, and the apply form only needs the answer.
- The Figma file has no job list, detail or apply frame, so the README says so and points to the token table instead of showing frames next to screenshots.

## Verified

- `ng test` 164 passed, `ng lint` clean, `ng build` OK.
- The production bundle contains the fake back end and the job data; the development bundle contains neither.
- Production build served as static files with json-server stopped: the list loads newest first, the search finds "LYON" in the location, a deep link to `/jobs/1/apply` loads, the form sends an application and shows the success message, `/jobs/999` shows "Offre introuvable.". No request goes to port 3000 and the console is empty.

## Concepts

`HttpInterceptorFn` and `withInterceptors`, environments with `fileReplacements`, importing JSON with `resolveJsonModule`, `HttpResponse` and `HttpErrorResponse`, `delay` and `mergeMap`.
