import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { AiService } from '../../../core/ai/ai.service';
import { Job } from '../../../core/models';
import { JobService } from '../job.service';
import { JobDetail } from './job-detail';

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
  requirements: ['3 ans sur Angular', 'Maîtrise de RxJS'],
  tags: ['Angular', 'RxJS'],
  publishedAt: '2026-12-01T09:00:00.000Z',
};

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class ApplyStub {}

describe('JobDetail', () => {
  const getById = vi.fn<(id: string) => Observable<Job>>();

  beforeEach(() => {
    getById.mockReset();
    getById.mockReturnValue(of(JOB));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'jobs', component: ApplyStub },
            { path: 'jobs/:id', component: JobDetail },
            { path: 'jobs/:id/apply', component: ApplyStub },
          ],
          // Fills the `id` input from the :id URL segment.
          withComponentInputBinding(),
        ),
        { provide: JobService, useValue: { getById } },
        { provide: AiService, useValue: { matchJob: vi.fn() } },
      ],
    });
  });

  async function open(url = '/jobs/1') {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement as HTMLElement;
    const settle = () => harness.fixture.whenStable();
    return { harness, root, settle };
  }

  it('loads the job whose id is in the URL', async () => {
    await open('/jobs/1');
    expect(getById).toHaveBeenCalledWith('1');
  });

  describe('data', () => {
    it('shows the title, company, location and publication date', async () => {
      const { root } = await open();
      expect(root.querySelector('h1')?.textContent).toContain('Développeur Front-End Angular');
      expect(root.textContent).toContain('Nexalis');
      expect(root.textContent).toContain('Paris');
      const time = root.querySelector('time') as HTMLTimeElement;
      expect(time.getAttribute('datetime')).toBe('2026-12-01T09:00:00.000Z');
      expect(time.textContent?.trim()).toBe('01/12/2026');
    });

    it('shows the contract type, the work mode and the salary', async () => {
      const { root } = await open();
      const tags = Array.from(root.querySelectorAll('.job-detail__facts app-tag')).map((tag) =>
        tag.textContent?.trim(),
      );
      expect(tags).toEqual(['CDI', 'Hybride']);
      expect(root.textContent).toMatch(/45\s000\s–\s55\s000\s€/);
    });

    it('shows the description, the requirements and the skills', async () => {
      const { root } = await open();
      expect(root.textContent).toContain('Faites évoluer notre plateforme SaaS.');
      const requirements = Array.from(root.querySelectorAll('.job-detail__requirements li')).map(
        (item) => item.textContent?.trim(),
      );
      expect(requirements).toEqual(['3 ans sur Angular', 'Maîtrise de RxJS']);
      const skills = Array.from(root.querySelectorAll('.job-detail__skills app-tag')).map((tag) =>
        tag.textContent?.trim(),
      );
      expect(skills).toEqual(['Angular', 'RxJS']);
    });

    it('links back to the job list', async () => {
      const { root } = await open();
      const back = root.querySelector('a.job-detail__back') as HTMLAnchorElement;
      expect(back.textContent).toContain('Retour aux offres');
      expect(back.getAttribute('href')).toBe('/jobs');
    });

    it('goes to the apply page from the apply button', async () => {
      const { root, harness } = await open();
      const apply = Array.from(root.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Postuler'),
      );
      apply?.click();
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/jobs/1/apply');
    });

    it('loads the other job when the id in the URL changes', async () => {
      const { harness, settle } = await open('/jobs/1');
      getById.mockReturnValue(of({ ...JOB, id: '2', title: 'Product Designer' }));
      await harness.navigateByUrl('/jobs/2');
      await settle();
      expect(getById).toHaveBeenLastCalledWith('2');
      expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
        'Product Designer',
      );
    });
  });

  describe('match with the resume', () => {
    const question = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Ce poste est-il fait pour moi ?'),
      );

    it('offers the question as a button and loads nothing else yet', async () => {
      const { root } = await open();

      expect(question(root)).toBeDefined();
      expect(root.querySelector('app-job-match')).toBeNull();
    });

    it('shows the resume form once the button is clicked', async () => {
      const { root, settle } = await open();
      question(root)?.click();
      await settle();

      expect(root.querySelector('app-job-match input[type="file"]')).not.toBeNull();
    });
  });

  describe('loading', () => {
    it('announces the loading state until the job arrives', async () => {
      const pending = new Subject<Job>();
      getById.mockReturnValue(pending);
      const { root, settle } = await open();
      expect(root.querySelector('[role="status"]')?.textContent).toContain('Chargement');
      expect(root.querySelector('h1')).toBeNull();

      pending.next(JOB);
      await settle();
      expect(root.querySelector('[role="status"]')).toBeNull();
      expect(root.querySelector('h1')).not.toBeNull();
    });
  });

  describe('not found', () => {
    it('says the job does not exist and links back to the list', async () => {
      getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
      const { root } = await open('/jobs/999');
      expect(root.querySelector('[role="status"]')?.textContent).toContain('Offre introuvable');
      expect(root.querySelector('a.job-detail__back')?.getAttribute('href')).toBe('/jobs');
      expect(root.querySelector('h1')).toBeNull();
    });
  });

  describe('error', () => {
    it('announces any other failed request', async () => {
      getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
      const { root } = await open();
      expect(root.querySelector('[role="alert"]')?.textContent).toContain(
        "Impossible de charger l'offre",
      );
      expect(root.querySelector('h1')).toBeNull();
    });
  });
});
