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

Not started: button, input field, tag, card.
