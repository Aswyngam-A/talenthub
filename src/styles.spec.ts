import { readFileSync } from 'node:fs';

// Checks the tokens in styles.scss. The file is injected into jsdom by hand, because unit tests
// do not load global styles.

const COLOURS: Record<string, string> = {
  '--color-primary': '#0A66C2',
  // Hover and error are not drawn in Figma.
  '--color-primary-hover': '#095CAF',
  '--color-navy': '#002D59',
  '--color-navy-deep': '#002549',
  '--color-accent': '#F4A120',
  '--color-accent-soft': '#FFE492',
  '--color-text': '#212529',
  '--color-text-muted': '#666666',
  '--color-text-placeholder': '#999999',
  '--color-surface': '#FFFFFF',
  '--color-surface-tint': '#EDF3FF',
  '--color-surface-subtle': '#F5F5FC',
  '--color-border': '#E5E5E5',
  '--color-error': '#D93025',
  '--color-tag-cyan': '#CDF3FF',
  '--color-tag-blue': '#CDE4FF',
  '--color-tag-green': '#D7FFCD',
};

// Pairs used in the UI; each must reach WCAG AA.
const TEXT_ON_BACKGROUND: [text: string, background: string][] = [
  ['--color-text', '--color-surface'],
  ['--color-surface', '--color-primary'],
  ['--color-surface', '--color-primary-hover'],
  ['--color-primary', '--color-surface'],
  ['--color-primary', '--color-surface-tint'],
  ['--color-text-muted', '--color-surface'],
  ['--color-error', '--color-surface'],
  ['--color-text', '--color-accent'],
  ['--color-text', '--color-tag-cyan'],
  ['--color-text', '--color-tag-blue'],
  ['--color-text', '--color-tag-green'],
];

// 4 px scale.
const SPACING_PX: Record<string, number> = {
  '--space-1': 4,
  '--space-2': 8,
  '--space-3': 12,
  '--space-4': 16,
  '--space-5': 20,
  '--space-6': 24,
  '--space-7': 28,
  '--space-8': 32,
  '--space-10': 40,
  '--space-12': 48,
  '--space-16': 64,
  '--space-20': 80,
};

const RADII_PX: Record<string, number> = {
  '--radius-sm': 5,
  '--radius-md': 8,
  '--radius-lg': 10,
  '--radius-xl': 14,
  '--radius-pill': 999,
};

const WEIGHTS: Record<string, string> = {
  '--weight-regular': '400',
  '--weight-medium': '500',
  '--weight-semibold': '600',
  '--weight-bold': '700',
};

const TEXT_STYLES = ['display', 'h1', 'h2', 'h3', 'lead', 'body', 'button', 'small'];
const SIZE_TOKENS = TEXT_STYLES.map((style) => `--text-${style}-size`);
const LINE_TOKENS = TEXT_STYLES.map((style) => `--text-${style}-line`);
const SHADOWS = ['--shadow-card', '--shadow-field', '--shadow-primary', '--shadow-sm'];

const AA_MIN_CONTRAST = 4.5;
const ROOT_FONT_PX = 16;
const HEX_COLOUR = /^#[0-9a-f]{6}$/i;
const REM_OR_CLAMP = /^(\d*\.?\d+rem|clamp\(.+\))$/;
const UNITLESS = /^\d*\.?\d+$/;

let rootStyle: CSSStyleDeclaration;

const token = (name: string): string => rootStyle.getPropertyValue(name).trim();

const missing = (names: string[]): string[] => names.filter((name) => token(name) === '');

const notMatching = (names: string[], pattern: RegExp): string[] =>
  names.filter((name) => !pattern.test(token(name)));

const mismatches = <T>(expected: Record<string, T>, read: (name: string) => T): string[] =>
  Object.entries(expected)
    .filter(([name, value]) => read(name) !== value)
    .map(([name, value]) => `${name}: expected ${value}, got "${token(name)}"`);

// rem assumes the default 16 px root size.
const toPx = (value: string): number => {
  const [, amount, unit] = /^(\d*\.?\d+)(px|rem)$/.exec(value) ?? [];
  return unit ? Number(amount) * (unit === 'rem' ? ROOT_FONT_PX : 1) : Number.NaN;
};

// WCAG 2.1 contrast ratio.
const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [first, second] = [luminance(a), luminance(b)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};

describe('design tokens (src/styles.scss)', () => {
  let styleElement: HTMLStyleElement;

  beforeAll(() => {
    // Strip `//` comments: valid SCSS, not CSS.
    const source = readFileSync('src/styles.scss', 'utf8').replace(/(^|\s)\/\/.*$/gm, '$1');
    styleElement = document.createElement('style');
    styleElement.textContent = source;
    document.head.append(styleElement);
    rootStyle = getComputedStyle(document.documentElement);
  });

  afterAll(() => styleElement.remove());

  describe('colours', () => {
    it('defines every colour token and the hero gradient', () => {
      expect(missing([...Object.keys(COLOURS), '--gradient-hero'])).toEqual([]);
    });

    it('writes solid colours as 6-digit hex, so contrast can be computed', () => {
      expect(notMatching(Object.keys(COLOURS), HEX_COLOUR)).toEqual([]);
    });

    it('uses the Figma values', () => {
      expect(mismatches(COLOURS, (name) => token(name).toUpperCase())).toEqual([]);
    });

    it('draws the hero gradient from cyan to primary to navy', () => {
      expect(token('--gradient-hero')).toMatch(/linear-gradient\(.*#21D1F7.*#0A66C2.*#002D59/i);
    });

    it('keeps every text/background pair at WCAG AA (4.5:1)', () => {
      const lowContrast = TEXT_ON_BACKGROUND.map(([text, background]) => ({
        text,
        background,
        ratio: contrast(token(text), token(background)),
      }))
        .filter(({ ratio }) => !(ratio >= AA_MIN_CONTRAST))
        .map(({ text, background, ratio }) => `${text} on ${background}: ${ratio.toFixed(2)}`);
      expect(lowContrast).toEqual([]);
    });
  });

  describe('typography', () => {
    it('defines the font family, the weights and a size and line height per text style', () => {
      expect(
        missing(['--font-family', ...Object.keys(WEIGHTS), ...SIZE_TOKENS, ...LINE_TOKENS]),
      ).toEqual([]);
    });

    it('uses Poppins with a generic fallback', () => {
      expect(token('--font-family')).toMatch(/^.*Poppins.*sans-serif$/);
    });

    it('uses the four Poppins weights drawn in Figma', () => {
      expect(mismatches(WEIGHTS, token)).toEqual([]);
    });

    it('sets font sizes in rem (or clamp), never px, so the browser font-size setting works', () => {
      expect(notMatching(SIZE_TOKENS, REM_OR_CLAMP)).toEqual([]);
    });

    it('sets the body text to 16 px, as in Figma', () => {
      expect(toPx(token('--text-body-size'))).toBe(ROOT_FONT_PX);
    });

    it('sets line heights as unitless ratios, so they follow the font size', () => {
      expect(notMatching(LINE_TOKENS, UNITLESS)).toEqual([]);
    });
  });

  describe('spacing and radii', () => {
    it('follows the 4 px spacing scale', () => {
      expect(mismatches(SPACING_PX, (name) => toPx(token(name)))).toEqual([]);
    });

    it('uses the Figma radii', () => {
      expect(mismatches(RADII_PX, (name) => toPx(token(name)))).toEqual([]);
    });
  });

  describe('shadows and states', () => {
    it('defines the four shadows', () => {
      expect(missing(SHADOWS)).toEqual([]);
    });

    it('defines the focus ring as a 2 px outline with a 2 px offset', () => {
      expect(token('--focus-ring')).toMatch(/^2px solid /);
      expect(token('--focus-offset')).toBe('2px');
    });

    it('dims disabled controls to 50 % opacity', () => {
      expect(token('--opacity-disabled')).toBe('0.5');
    });
  });
});
