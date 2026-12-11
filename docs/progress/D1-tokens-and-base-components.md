# D1: Tokens and base components

## Design tokens

### Built

- `docs/design-tokens.md`: values read from the Figma file.
- `src/styles.scss`: colours, typography, spacing, radii, shadows, states, and base rules (`box-sizing`, `body`, `:focus-visible`).
- `src/styles.spec.ts`: checks every token, its Figma value, the 4 px scale and WCAG AA contrast.

### Why

- Tokens are named by role, not by colour.
- Size, line height and weight are separate tokens.
- Type sizes and spacing in rem, so they follow the user's font size; radii in px.
- Figma has no phone frame: `display` and `h1` are fluid with `clamp()`.
- Figma has no hover, focus, disabled or error states: they are defined in the tokens.
- `--gradient-hero` is used on small decorative circles in Figma; the name is kept.

### Verified

- `ng test` 23 passed, `ng lint` clean, `ng build` OK.

### Concepts

CSS custom properties, `clamp()`, rem, `:focus-visible`, WCAG contrast, testing CSS in jsdom.

## Self-hosted Poppins

### Built

- `@fontsource/poppins` 5.3.1: latin subset, weights 400, 500, 600, 700, listed in `angular.json` before `styles.scss`.
- `src/fonts.spec.ts`: checks the weights are bundled and that no Google Fonts request exists.

### Why

- No third-party request (GDPR), and the font works offline.
- Latin subset covers all French characters; four weights match the tokens.

### Verified

- `ng test` 33 passed, `ng lint` clean, `ng build` OK (8 font files emitted).
- In the browser: all four weights load from localhost; `body` uses Poppins 16 px; no console errors.
- To check with the first component: `:focus-visible`.

### Concepts

`@font-face`, `font-display: swap`, unicode subsets, Angular `styles` option.

## Base components

All in `src/app/shared/ui/`, one folder each, with a spec next to the component.

### Built

- `button`: `button[app-button]` on a native `<button>`. Inputs `variant` (primary, secondary), `type`, `loading`, `disabled`. A spinner and `aria-busy` while loading.
- `input-field`: `app-input-field` with label, native input and error message. Works with `formControl` and `formControlName`. Inputs `label`, `type`, `placeholder`, `error`.
- `tag`: `app-tag`, a static label. Input `variant` (cyan, blue, green).
- `card`: `app-card`, a styled container with projected content.
- `eslint.config.js`: the component selector rule also allows attribute selectors, for `button[app-button]`.
- `docs/screenshots/base-components-desktop.png` and `-mobile.png`: every component and state.

### Why

- The button enhances a native element, so keyboard, focus and form submit stay native. `type` defaults to `button` so a click never submits a form by accident.
- The input field implements `ControlValueAccessor`, the standard way to plug a custom control into reactive forms. It only displays the `error` it receives; the page owns the wording.
- Errors use `role="alert"`, `aria-invalid` and `aria-describedby`. Every input has a `<label for>` with a unique id.
- The card adds no role: the page picks the element (link, list item, article).
- Figma has no components or states for these. Colours, spacing and shadows come from the tokens; hover, focus, disabled, error and loading are defined here. Tag and card shapes (5 px and 10 px radii) are set here too.
- Tag and card have no interactive states: they are static.
- Mobile: buttons wrap onto a new row when they do not fit, and input fields take the full width.

### Verified

- `ng test` 58 passed, `ng lint` clean, `ng build` OK (initial total 194.46 kB).
- In the browser at 375 px and 1280 px: no horizontal overflow, no console errors.
- Button: hover, disabled, loading and keyboard focus ring. `:focus-visible` works.
- Input field: typing updates the control, hover and focus borders, an invalid field stays red on hover, labels and `aria-describedby` linked.
- Tag contrast 11.9 to 14.0 against its background.

### Concepts

Attribute selectors, `host` bindings, `:host()` styling, signal `input()`, `booleanAttribute`, content projection with `<ng-content />`, `ControlValueAccessor`, `NG_VALUE_ACCESSOR`, `forwardRef`, ARIA states.
