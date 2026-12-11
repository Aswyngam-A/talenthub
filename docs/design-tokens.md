# Design tokens

Source: "Job Finding Platform" by Aijaz Ahmed (Figma Community, CC BY 4.0), page "Main Page".
Implemented in `src/styles.scss`, checked by `src/styles.spec.ts`.

The Figma file is a marketing site: it has no styles, variables or components, no hover, focus,
disabled or error states, and no job list, detail or apply screens. Tokens are the most-used
values per property, snapped to clean numbers. Job screens are built from these tokens and the
base components.

## Colours

| Token                                   | Value                                                            | Used for                          |
| --------------------------------------- | ---------------------------------------------------------------- | --------------------------------- |
| `--color-primary`                       | `#0A66C2`                                                        | Primary button, links             |
| `--color-primary-hover`                 | `#095CAF`                                                        | Primary hover (not in Figma)      |
| `--color-navy`                          | `#002D59`                                                        | Headings, stats                   |
| `--color-navy-deep`                     | `#002549`                                                        | FAQ questions                     |
| `--color-accent`                        | `#F4A120`                                                        | Highlights                        |
| `--color-accent-soft`                   | `#FFE492`                                                        | Secondary button and card borders |
| `--color-text`                          | `#212529`                                                        | Body text                         |
| `--color-text-muted`                    | `#666666`                                                        | Footer, small print               |
| `--color-text-placeholder`              | `#999999`                                                        | Placeholders                      |
| `--color-surface`                       | `#FFFFFF`                                                        | Cards, fields                     |
| `--color-surface-tint`                  | `#EDF3FF`                                                        | Light blue sections               |
| `--color-surface-subtle`                | `#F5F5FC`                                                        | Subtle backgrounds                |
| `--color-border`                        | `#E5E5E5`                                                        | Thin borders                      |
| `--color-error`                         | `#D93025`                                                        | Errors (not in Figma)             |
| `--color-tag-cyan` / `-blue` / `-green` | `#CDF3FF` / `#CDE4FF` / `#D7FFCD`                                | Tags                              |
| `--gradient-hero`                       | `linear-gradient(180deg, #21D1F7 0%, #0A66C2 51%, #002D59 100%)` | Decorative circles                |

## Typography

Poppins, weights 400, 500, 600, 700 (`--weight-regular`, `-medium`, `-semibold`, `-bold`).
Each style has `--text-<name>-size` and `--text-<name>-line`. Sizes are in rem.

| Name      | Size / line  | Weight                     | Used for       |
| --------- | ------------ | -------------------------- | -------------- |
| `display` | 50 px / 1.3  | 700                        | Page titles    |
| `h1`      | 44 px / 1.2  | 600                        | Section titles |
| `h2`      | 24 px / 1.5  | 600                        | Card titles    |
| `h3`      | 20 px / 1.2  | 600                        | Small titles   |
| `lead`    | 18 px / 1.28 | 500                        | Card subtitles |
| `body`    | 16 px / 1.5  | 400                        | Body text      |
| `button`  | 16 px / 1.5  | 600 primary, 500 secondary | Buttons        |
| `small`   | 12 px / 1.5  | 400                        | Captions       |

`display` and `h1` shrink on phones (down to 33 px and 28 px).

## Spacing

4 px scale in rem: `--space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 20, `-6` 24, `-7` 28, `-8` 32,
`-10` 40, `-12` 48, `-16` 64, `-20` 80. Figma values snap to the nearest step (19 → 20, 25 → 24,
44 → 40).

## Radii

| Token           | Value  | Used for                      |
| --------------- | ------ | ----------------------------- |
| `--radius-sm`   | 5 px   | Primary button                |
| `--radius-md`   | 8 px   | Secondary and outline buttons |
| `--radius-lg`   | 10 px  | Cards                         |
| `--radius-xl`   | 14 px  | Form fields                   |
| `--radius-pill` | 999 px | Tags                          |

## Shadows

| Token              | Value                              |
| ------------------ | ---------------------------------- |
| `--shadow-card`    | `0 4px 65px rgb(41 44 124 / 15%)`  |
| `--shadow-field`   | `0 10px 56px rgb(38 45 118 / 8%)`  |
| `--shadow-primary` | `0 8px 16px rgb(10 102 194 / 24%)` |
| `--shadow-sm`      | `0 1px 7px rgb(0 0 0 / 10%)`       |

## States (not in Figma)

- Hover: `--color-primary-hover`.
- Focus: `--focus-ring` (2 px primary outline) with `--focus-offset` 2 px, on `:focus-visible`.
- Disabled: `--opacity-disabled` 0.5.
- Error: `--color-error`.

## Base components as drawn

- **Primary button**: 160 × 50, primary fill, white Poppins 600 16 px, radius 5, `--shadow-primary`.
- **Secondary button**: white, 1 px `--color-accent-soft` border, radius 8, padding 16 / 40,
  Poppins 500 16 px.
- **Outline button**: white, 1 px primary border, radius 8.
- **Input field**: white, no border, radius 14, `--shadow-field`, 70 px high, 16 px text.
- **Tag**: pill, light background, 34 px high.
- **Card**: white, 1 px `--color-accent-soft` border, radius 10, padding 40, gap 24.

## Contrast (WCAG 2.1)

| Pair                       | Ratio                                               |
| -------------------------- | --------------------------------------------------- |
| `--color-text` on surface  | 15.43                                               |
| Surface on primary         | 5.69                                                |
| Surface on primary hover   | 6.64                                                |
| Primary on surface         | 5.69                                                |
| Primary on surface tint    | 5.11                                                |
| Muted text on surface      | 5.74                                                |
| Error on surface           | 4.77                                                |
| Text on accent             | 7.32                                                |
| **White on accent**        | 2.11, fails: never used                             |
| **Placeholder on surface** | 2.85, fails: hint only, every field has a `<label>` |
