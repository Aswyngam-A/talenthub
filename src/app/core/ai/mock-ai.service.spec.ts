import { Job, MatchResult } from '../models';
import { MockAiService } from './mock-ai.service';

const JOB: Job = {
  id: '1',
  title: 'Développeur Front-End Angular',
  company: 'Nexalis',
  location: 'Paris',
  contractType: 'CDI',
  workMode: 'Hybride',
  salaryMin: 45000,
  salaryMax: 55000,
  description: 'Faites évoluer notre plateforme SaaS.',
  requirements: ['3 ans sur Angular'],
  tags: ['Angular', 'RxJS', 'TypeScript'],
  publishedAt: '2026-12-01T09:00:00.000Z',
};

describe('MockAiService', () => {
  const service = new MockAiService();

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // The mock answers after a delay, like a real call.
  function match(tags: readonly string[], resume: string): MatchResult {
    let result: MatchResult | undefined;
    service.matchJob({ ...JOB, tags }, resume).subscribe((value) => (result = value));
    vi.runAllTimers();
    return result as MatchResult;
  }

  it('answers after a delay, not instantly', () => {
    let result: MatchResult | undefined;
    service.matchJob(JOB, 'Angular').subscribe((value) => (result = value));

    expect(result).toBeUndefined();
    vi.runAllTimers();
    expect(result).toBeDefined();
  });

  it('scores the share of the job skills found in the resume', () => {
    const result = match(['Angular', 'RxJS', 'TypeScript'], 'Dix ans de Angular et RxJS.');

    expect(result.score).toBe(67);
    expect(result.matched).toEqual(['Angular', 'RxJS']);
    expect(result.missing).toEqual(['TypeScript']);
  });

  it('ignores the case of the resume', () => {
    expect(match(['Angular'], 'ANGULAR et angular').matched).toEqual(['Angular']);
  });

  it('matches whole words only', () => {
    const result = match(['Java'], 'Expert JavaScript');

    expect(result.matched).toEqual([]);
    expect(result.missing).toEqual(['Java']);
  });

  it('matches skills that contain symbols', () => {
    const result = match(['C#', 'Node.js', '.NET'], 'Je code en C#, Node.js et .NET.');

    expect(result.score).toBe(100);
  });

  it('scores 100 with nothing missing when every skill is found', () => {
    const result = match(['Angular', 'RxJS'], 'Angular, RxJS');

    expect(result.score).toBe(100);
    expect(result.missing).toEqual([]);
  });

  it('scores 0 when no skill is found', () => {
    const result = match(['Angular', 'RxJS'], 'Comptable.');

    expect(result.score).toBe(0);
    expect(result.matched).toEqual([]);
  });

  it('scores 0 for a job without skills', () => {
    const result = match([], 'Angular');

    expect(result).toEqual(expect.objectContaining({ score: 0, matched: [], missing: [] }));
  });

  it('words the summary differently for a high, a medium and a low score', () => {
    const high = match(['Angular', 'RxJS'], 'Angular, RxJS').summary;
    const medium = match(['Angular', 'RxJS'], 'Angular').summary;
    const low = match(['Angular', 'RxJS'], 'Comptable').summary;

    expect(new Set([high, medium, low]).size).toBe(3);
    expect([high, medium, low].every((summary) => summary.length > 0)).toBe(true);
  });
});
