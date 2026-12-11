import { existsSync, readFileSync } from 'node:fs';

// Poppins is self-hosted: no request to Google, and it works offline.

interface AngularJson {
  projects: { talenthub: { architect: { build: { options: { styles: string[] } } } } };
}

// The weights defined by --weight-* in styles.scss, in the latin subset (covers French).
const WEIGHTS = [400, 500, 600, 700];
const FONT_FILES = WEIGHTS.map((weight) => `node_modules/@fontsource/poppins/latin-${weight}.css`);

describe('self-hosted Poppins', () => {
  const { styles } = (JSON.parse(readFileSync('angular.json', 'utf8')) as AngularJson).projects
    .talenthub.architect.build.options;

  it.each(FONT_FILES)('bundles %s in the build', (file) => {
    expect(styles).toContain(file);
  });

  it.each(FONT_FILES)('has %s installed', (file) => {
    expect(existsSync(file)).toBe(true);
  });

  it('loads the font files before the app styles, so tokens can rely on them', () => {
    const lastFont = Math.max(...FONT_FILES.map((file) => styles.indexOf(file)));
    expect(lastFont).toBeLessThan(styles.indexOf('src/styles.scss'));
  });

  it('does not request fonts from Google', () => {
    expect(readFileSync('src/index.html', 'utf8')).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });
});
