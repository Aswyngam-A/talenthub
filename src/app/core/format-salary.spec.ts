import { formatSalary } from './format-salary';

describe('formatSalary', () => {
  // `\s` also matches the non-breaking spaces used by French number formatting.
  it('shows a range in euros', () => {
    expect(formatSalary(45000, 55000)).toMatch(/^45\s000\s–\s55\s000\s€$/);
  });

  it('shows one amount when the salary is fixed', () => {
    expect(formatSalary(7200, 7200)).toMatch(/^7\s200\s€$/);
  });
});
