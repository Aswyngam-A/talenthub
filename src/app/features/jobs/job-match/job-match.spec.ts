import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { AiService } from '../../../core/ai/ai.service';
import { Job, MatchResult } from '../../../core/models';
import { JobMatch } from './job-match';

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

const RESULT: MatchResult = {
  score: 67,
  matched: ['Angular', 'RxJS'],
  missing: ['TypeScript'],
  summary: 'Votre profil correspond en partie à ce poste.',
};

describe('JobMatch', () => {
  const matchJob = vi.fn<(job: Job, resumeText: string) => Observable<MatchResult>>();
  let fixture: ComponentFixture<JobMatch>;
  let root: HTMLElement;

  beforeEach(async () => {
    matchJob.mockReset();
    matchJob.mockReturnValue(of(RESULT));
    TestBed.configureTestingModule({ providers: [{ provide: AiService, useValue: { matchJob } }] });
    fixture = TestBed.createComponent(JobMatch);
    fixture.componentRef.setInput('job', JOB);
    root = fixture.nativeElement;
    await fixture.whenStable();
  });

  // Reading a file is asynchronous: wait one macrotask for it, then for the view.
  async function pick(file: File): Promise<void> {
    const input = root.querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change'));
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  const resume = (content = 'Angular et RxJS', name = 'cv.txt') =>
    new File([content], name, { type: 'text/plain' });

  const texts = (selector: string) =>
    Array.from(root.querySelectorAll(selector)).map((item) => item.textContent?.trim());

  describe('before a file is chosen', () => {
    it('asks the question and offers a labelled file field for text resumes', () => {
      expect(root.querySelector('h2')?.textContent).toContain('Ce poste est-il fait pour moi ?');
      const input = root.querySelector('input[type="file"]') as HTMLInputElement;
      expect(root.querySelector(`label[for="${input.id}"]`)).not.toBeNull();
      expect(input.getAttribute('accept')).toBe('.txt,.md');
    });

    it('shows no result and does not call the AI', () => {
      expect(root.querySelector('[role="status"]')).toBeNull();
      expect(root.querySelector('[role="alert"]')).toBeNull();
      expect(matchJob).not.toHaveBeenCalled();
    });
  });

  describe('analysis', () => {
    it('sends the job and the text of the file to the AI', async () => {
      await pick(resume('Angular et RxJS'));

      expect(matchJob).toHaveBeenCalledWith(JOB, 'Angular et RxJS');
    });

    it('announces the analysis until the AI answers', async () => {
      const pending = new Subject<MatchResult>();
      matchJob.mockReturnValue(pending);
      await pick(resume());

      expect(root.querySelector('[role="status"]')?.textContent).toContain('Analyse');

      pending.next(RESULT);
      await fixture.whenStable();
      expect(root.textContent).not.toContain('Analyse en cours');
    });

    it('shows the score and the summary', async () => {
      await pick(resume());

      expect(root.textContent).toContain('67 %');
      expect(root.textContent).toContain(RESULT.summary);
    });

    it('lists the matched and the missing skills', async () => {
      await pick(resume());

      expect(texts('.job-match__matched app-tag')).toEqual(['Angular', 'RxJS']);
      expect(texts('.job-match__missing app-tag')).toEqual(['TypeScript']);
    });

    it('says so when no skill is matched or none is missing', async () => {
      matchJob.mockReturnValue(of({ ...RESULT, score: 0, matched: [], missing: [] }));
      await pick(resume());

      expect(root.querySelector('.job-match__matched')?.textContent).toContain(
        'Aucune compétence trouvée',
      );
      expect(root.querySelector('.job-match__missing')?.textContent).toContain(
        'Aucune compétence manquante',
      );
    });

    it('replaces the result when another file is chosen', async () => {
      await pick(resume());
      matchJob.mockReturnValue(of({ ...RESULT, score: 100, matched: ['Angular'], missing: [] }));
      await pick(resume('Angular', 'autre.md'));

      expect(root.textContent).toContain('100 %');
      expect(root.textContent).not.toContain('67 %');
    });

    it('ignores the late answer of a file that was replaced', async () => {
      const slow = new Subject<MatchResult>();
      matchJob.mockReturnValueOnce(slow);
      await pick(resume());
      matchJob.mockReturnValue(of({ ...RESULT, score: 100, matched: ['Angular'], missing: [] }));
      await pick(resume('Angular', 'autre.md'));

      slow.next(RESULT);
      await fixture.whenStable();
      expect(root.textContent).toContain('100 %');
      expect(root.textContent).not.toContain('67 %');
    });
  });

  describe('errors', () => {
    it('refuses a file that is not a text resume, without calling the AI', async () => {
      await pick(new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' }));

      expect(root.querySelector('[role="alert"]')?.textContent).toContain('.txt');
      expect(matchJob).not.toHaveBeenCalled();
    });

    it('announces a failed analysis', async () => {
      matchJob.mockReturnValue(throwError(() => new Error('down')));
      await pick(resume());

      expect(root.querySelector('[role="alert"]')?.textContent).toContain('Réessayez');
    });

    it('recovers when a valid file is chosen after a refused one', async () => {
      await pick(new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' }));
      await pick(resume());

      expect(root.querySelector('[role="alert"]')).toBeNull();
      expect(root.textContent).toContain('67 %');
    });
  });
});
