# TalentHub

TalentHub is a front-end HR platform where candidates search job offers, read them and apply, with an AI assistant that tells them whether a job fits their resume.

**Live demo: https://aswyngam-a.github.io/talenthub/**

It is built with Angular 22 (standalone components, signals, zoneless, OnPush). The AI is mocked and the back end is fake: nothing here needs an API key or a server.

## Scope: the candidate journey

| Step       | What the candidate does                                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Search** | Browses the job list and filters it by title, company or city. Loading, error, empty and data are handled.                   |
| **Read**   | Opens an offer: contract, work mode, salary, description, requirements and skills.                                           |
| **Match**  | Asks "Ce poste est-il fait pour moi ?", uploads a `.txt` or `.md` resume and gets a score with the skills found and missing. |
| **Apply**  | Fills a validated form (name, e-mail, cover letter) and sends the application.                                               |

## Screens

| Screen          | Desktop (1280 px)                                                | Phone (375 px)                                                  |
| --------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- |
| Job list        | ![Job list](docs/screenshots/job-list-desktop.png)               | ![Job list](docs/screenshots/job-list-mobile.png)               |
| Job detail      | ![Job detail](docs/screenshots/job-detail-desktop.png)           | ![Job detail](docs/screenshots/job-detail-mobile.png)           |
| Match score     | ![Match score](docs/screenshots/job-match-desktop.png)           | ![Match score](docs/screenshots/job-match-mobile.png)           |
| Apply form      | ![Apply form](docs/screenshots/apply-desktop.png)                | ![Apply form](docs/screenshots/apply-mobile.png)                |
| Base components | ![Base components](docs/screenshots/base-components-desktop.png) | ![Base components](docs/screenshots/base-components-mobile.png) |

## Figma and the app

The design source is the Figma Community file [Job Finding Platform](https://www.figma.com/community/file/1245276061308375297/job-finding-platform) (Aijaz Ahmed, CC BY 4.0).

That file is a marketing site: home, process, FAQ, services, an intake form and a payment page. It has **no job list, job detail or apply frame**, so there is no frame to put next to those screenshots. What it does provide is the visual language, and that is what the app follows.

| From Figma                                           | In the app                                                                                   |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Colours, Poppins type scale, spacing, radii, shadows | CSS variables in `src/styles.scss` (table in [docs/design-tokens.md](docs/design-tokens.md)) |
| Buttons, input fields, tags, cards as drawn          | `src/app/shared/ui/`                                                                         |

## How the design was integrated

1. **Tokens first.** The Figma file defines no styles or variables, so the most-used value per property was read and snapped to a clean scale (4 px spacing). Every token is covered by a test, including the WCAG AA contrast of text pairs.
2. **Base components.** Button, input field, tag and card in `src/app/shared/ui/`, hand-built (no UI library), each with its states.
3. **Pages.** Job list, job detail, match block and apply form are assembled from those components.

Decisions where the mockup was unclear or silent:

- **No hover, focus, disabled or error states in Figma.** They are defined in the tokens: hover darkens the primary colour, focus is a 2 px outline on `:focus-visible`, disabled is 50 % opacity, errors are red and announced with `role="alert"`.
- **No phone frames.** Headings are fluid with `clamp()`. The job list is one column on a phone, two from 768 px and three from 1100 px; detail and form are one column with the card filling the width.
- **No job screens.** Cards, tags and fields are reused with the same tokens, so the new screens read as part of the same design.

Each milestone's choices are written down in [docs/progress/](docs/progress/).

## How AI was used

AI was a pair programmer, not the author. The rule was **tests first**: write the failing test, watch it fail, then write the code that makes it pass, and only call a step done when `ng test`, `ng lint` and `ng build` are all green. The design decisions stayed with the developer.

The product's own AI is behind an abstract `AiService`; `MockAiService` is provided in `app.config.ts` with `useClass`. It scores a job by the share of its skills found in the resume. No API key and no real model call exist in the front end; a real implementation would call a back end.

## Run it locally

Requires Node 24.

```bash
npm install
npm run api     # json-server on http://localhost:3000, serves db.json
npm start       # app on http://localhost:4200, in another terminal
```

### Checks

```bash
npm test -- --watch=false   # unit tests
npm run lint
npm run build
```

### Production build

`npm run build` replaces `src/environments/environment.ts` with `environment.production.ts`, which adds an HTTP interceptor (`src/app/core/fake-backend/`) that answers every call meant for json-server from `db.json` itself, with a short delay. The built app therefore runs on any static host with no server behind it; the demo above is deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. Applications sent from the form are accepted but not stored.

## Next steps

- **Recruiter side**: post a job, edit and close offers.
- **Applications list**: recruiters review the applications received per job.
- **Role guard**: a functional `roleGuard` to separate candidate and recruiter routes, with an `ApplicationStore` holding the shared state.
