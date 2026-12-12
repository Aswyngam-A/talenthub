import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of, Subject, throwError } from 'rxjs';
import { Job } from '../../../core/models';
import { JobService } from '../job.service';
import { JobsPage } from './jobs-page';

const DEBOUNCE_MS = 300;

const makeJob = (id: string, title: string): Job => ({
  id,
  title,
  company: 'Nexalis',
  location: 'Paris',
  contractType: 'CDI',
  workMode: 'Hybride',
  salaryMin: 45000,
  salaryMax: 55000,
  description: 'Faites évoluer notre plateforme.',
  requirements: ['Angular'],
  tags: ['Angular'],
  publishedAt: '2026-12-01T09:00:00.000Z',
});

const ANGULAR_JOB = makeJob('1', 'Développeur Angular');
const DESIGN_JOB = makeJob('2', 'Product Designer');

describe('JobsPage', () => {
  const getJobs = vi.fn<(term?: string) => Observable<readonly Job[]>>();

  beforeEach(() => {
    vi.useFakeTimers();
    getJobs.mockReset();
    getJobs.mockReturnValue(of([ANGULAR_JOB, DESIGN_JOB]));
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: JobService, useValue: { getJobs } }],
    });
  });

  afterEach(() => vi.useRealTimers());

  function setup() {
    const fixture = TestBed.createComponent(JobsPage);
    const root = fixture.nativeElement as HTMLElement;
    // Fake timers: move the clock, then render what the signals now hold.
    const wait = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    const type = (text: string) => {
      const input = root.querySelector('input') as HTMLInputElement;
      input.value = text;
      input.dispatchEvent(new Event('input'));
    };
    const titles = () =>
      Array.from(root.querySelectorAll('app-job-card h2')).map((title) =>
        title.textContent?.trim(),
      );
    return { root, wait, type, titles };
  }

  it('has a labelled search field', async () => {
    const { root, wait } = setup();
    await wait();
    expect(root.querySelector('label')?.textContent).toContain('Rechercher une offre');
  });

  describe('data', () => {
    it('lists every job at start, without waiting for the debounce', async () => {
      const { wait, titles } = setup();
      await wait();
      expect(getJobs).toHaveBeenCalledTimes(1);
      expect(getJobs).toHaveBeenCalledWith('');
      expect(titles()).toEqual(['Développeur Angular', 'Product Designer']);
    });
  });

  describe('loading', () => {
    it('announces the loading state until the jobs arrive', async () => {
      const pending = new Subject<readonly Job[]>();
      getJobs.mockReturnValue(pending);
      const { root, wait, titles } = setup();
      await wait();
      expect(root.querySelector('[role="status"]')?.textContent).toContain('Chargement');
      expect(titles()).toEqual([]);

      pending.next([ANGULAR_JOB]);
      await wait();
      expect(root.querySelector('[role="status"]')).toBeNull();
      expect(titles()).toEqual(['Développeur Angular']);
    });
  });

  describe('error', () => {
    it('announces a failed request', async () => {
      getJobs.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
      const { root, wait, titles } = setup();
      await wait();
      expect(root.querySelector('[role="alert"]')?.textContent).toContain(
        'Impossible de charger les offres',
      );
      expect(titles()).toEqual([]);
    });

    it('recovers on the next search', async () => {
      getJobs.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 500 })));
      const { root, wait, type, titles } = setup();
      await wait();
      expect(root.querySelector('[role="alert"]')).not.toBeNull();

      type('angular');
      await wait(DEBOUNCE_MS);
      expect(root.querySelector('[role="alert"]')).toBeNull();
      expect(titles()).toEqual(['Développeur Angular', 'Product Designer']);
    });
  });

  describe('empty', () => {
    it('says so when nothing matches', async () => {
      getJobs.mockReturnValue(of([]));
      const { root, wait, titles } = setup();
      await wait();
      expect(root.querySelector('[role="status"]')?.textContent).toContain('Aucune offre');
      expect(titles()).toEqual([]);
    });
  });

  describe('search', () => {
    it('waits for a pause in typing, then searches once with the last text', async () => {
      const { wait, type } = setup();
      await wait();
      getJobs.mockClear();

      type('a');
      await wait(100);
      type('an');
      await wait(100);
      type('ang');
      await wait(DEBOUNCE_MS - 1);
      expect(getJobs).not.toHaveBeenCalled();

      await wait(1);
      expect(getJobs).toHaveBeenCalledTimes(1);
      expect(getJobs).toHaveBeenCalledWith('ang');
    });

    it('does not search again for the same text', async () => {
      const { wait, type } = setup();
      await wait();
      type('ang');
      await wait(DEBOUNCE_MS);
      getJobs.mockClear();

      type('ang');
      await wait(DEBOUNCE_MS);
      expect(getJobs).not.toHaveBeenCalled();
    });

    it('does not search again when the text goes back to what is already shown', async () => {
      const { wait, type } = setup();
      await wait();
      getJobs.mockClear();

      type('a');
      await wait(100);
      type('');
      await wait(DEBOUNCE_MS);
      expect(getJobs).not.toHaveBeenCalled();
    });

    it('ignores a slow answer to an older search', async () => {
      const first = new Subject<readonly Job[]>();
      const second = new Subject<readonly Job[]>();
      const { wait, type, titles } = setup();
      await wait();
      getJobs.mockReturnValueOnce(first).mockReturnValueOnce(second);

      type('a');
      await wait(DEBOUNCE_MS);
      type('ab');
      await wait(DEBOUNCE_MS);

      second.next([DESIGN_JOB]);
      first.next([ANGULAR_JOB]);
      await wait();
      expect(titles()).toEqual(['Product Designer']);
    });
  });
});
