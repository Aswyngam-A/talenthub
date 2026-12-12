import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of, Subject, throwError } from 'rxjs';
import { Application, Job, NewApplication } from '../../../core/models';
import { JobService } from '../../jobs/job.service';
import { ApplicationService } from '../application.service';
import { ApplyPage } from './apply-page';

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
  tags: ['Angular'],
  publishedAt: '2026-12-01T09:00:00.000Z',
};

const VALID = {
  fullName: 'Ada Lovelace',
  email: 'ada@exemple.fr',
  coverLetter: 'Je souhaite rejoindre votre équipe avec enthousiasme.',
};

const SAVED: Application = { id: '7', jobId: '1', createdAt: '2026-12-12T10:00:00.000Z', ...VALID };

const NAME = 'Nom complet';
const EMAIL = 'Adresse e-mail';
const LETTER = 'Lettre de motivation';

describe('ApplyPage', () => {
  const getById = vi.fn<(id: string) => Observable<Job>>();
  const create = vi.fn<(application: NewApplication) => Observable<Application>>();

  beforeEach(() => {
    getById.mockReset();
    getById.mockReturnValue(of(JOB));
    create.mockReset();
    create.mockReturnValue(of(SAVED));
    TestBed.configureTestingModule({
      providers: [
        // Fills the `id` input from the :id URL segment.
        provideRouter(
          [{ path: 'jobs/:id/apply', component: ApplyPage }],
          withComponentInputBinding(),
        ),
        { provide: JobService, useValue: { getById } },
        { provide: ApplicationService, useValue: { create } },
      ],
    });
  });

  async function open(url = '/jobs/1/apply') {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement as HTMLElement;
    const settle = () => harness.fixture.whenStable();

    // Finds a field through its <label>, as a user (or a screen reader) would.
    const field = (label: string) => {
      const found = Array.from(root.querySelectorAll('label')).find((item) =>
        item.textContent?.includes(label),
      );
      return root.querySelector(`#${found?.htmlFor}`) as HTMLInputElement | HTMLTextAreaElement;
    };
    const type = async (label: string, value: string) => {
      const control = field(label);
      control.value = value;
      control.dispatchEvent(new Event('input'));
      await settle();
    };
    const leave = async (label: string) => {
      field(label).dispatchEvent(new Event('blur'));
      await settle();
    };
    const fillValid = async () => {
      await type(NAME, VALID.fullName);
      await type(EMAIL, VALID.email);
      await type(LETTER, VALID.coverLetter);
    };
    const submitButton = () => root.querySelector('button[type="submit"]') as HTMLButtonElement;
    const submit = async () => {
      submitButton().click();
      await settle();
    };
    const alerts = () =>
      Array.from(root.querySelectorAll('[role="alert"]')).map((alert) => alert.textContent?.trim());

    return { root, settle, field, type, leave, fillValid, submitButton, submit, alerts };
  }

  describe('job', () => {
    it('loads the job whose id is in the URL', async () => {
      await open('/jobs/1/apply');
      expect(getById).toHaveBeenCalledWith('1');
    });

    it('shows which job the user is applying to', async () => {
      const { root } = await open();
      expect(root.querySelector('h1')?.textContent).toContain('Développeur Front-End Angular');
      expect(root.textContent).toContain('Nexalis');
    });

    it('links back to the job list', async () => {
      const { root } = await open();
      expect(root.querySelector('a.apply__back')?.getAttribute('href')).toBe('/jobs');
    });

    it('announces the loading state and shows no form until the job arrives', async () => {
      const pending = new Subject<Job>();
      getById.mockReturnValue(pending);
      const { root, settle } = await open();
      expect(root.querySelector('[role="status"]')?.textContent).toContain('Chargement');
      expect(root.querySelector('form')).toBeNull();

      pending.next(JOB);
      await settle();
      expect(root.querySelector('form')).not.toBeNull();
    });

    it('says the job does not exist and shows no form', async () => {
      getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
      const { root } = await open('/jobs/999/apply');
      expect(root.querySelector('[role="status"]')?.textContent).toContain('Offre introuvable');
      expect(root.querySelector('form')).toBeNull();
    });

    it('announces any other failed request and shows no form', async () => {
      getById.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
      const { root } = await open();
      expect(root.querySelector('[role="alert"]')?.textContent).toContain(
        "Impossible de charger l'offre",
      );
      expect(root.querySelector('form')).toBeNull();
    });
  });

  describe('form', () => {
    it('has a labelled field for the name, the email and the cover letter', async () => {
      const { field } = await open();
      expect(field(NAME).tagName).toBe('INPUT');
      expect(field(EMAIL).tagName).toBe('INPUT');
      expect(field(EMAIL).type).toBe('email');
      expect(field(LETTER).tagName).toBe('TEXTAREA');
    });

    it('shows no error before the user has touched anything', async () => {
      const { alerts } = await open();
      expect(alerts()).toEqual([]);
    });

    it('does not scold a field while the user is still typing in it', async () => {
      const { type, alerts } = await open();
      await type(EMAIL, 'ada');
      expect(alerts()).toEqual([]);
    });
  });

  describe('validation', () => {
    it('requires the name', async () => {
      const { leave, alerts } = await open();
      await leave(NAME);
      expect(alerts()).toEqual(['Le nom complet est obligatoire.']);
    });

    it('requires the email', async () => {
      const { leave, alerts } = await open();
      await leave(EMAIL);
      expect(alerts()).toEqual(["L'adresse e-mail est obligatoire."]);
    });

    it('rejects an email that is not an email', async () => {
      const { type, leave, alerts } = await open();
      await type(EMAIL, 'ada');
      await leave(EMAIL);
      expect(alerts()).toEqual(['Saisissez une adresse e-mail valide.']);
    });

    it('requires the cover letter', async () => {
      const { leave, alerts } = await open();
      await leave(LETTER);
      expect(alerts()).toEqual(['La lettre de motivation est obligatoire.']);
    });

    it('rejects a cover letter shorter than 20 characters', async () => {
      const { type, leave, alerts } = await open();
      await type(LETTER, 'Trop court');
      await leave(LETTER);
      expect(alerts()).toEqual(['La lettre de motivation doit faire au moins 20 caractères.']);
    });

    it('accepts a cover letter of exactly 20 characters', async () => {
      const { type, leave, alerts } = await open();
      await type(LETTER, 'a'.repeat(20));
      await leave(LETTER);
      expect(alerts()).toEqual([]);
    });

    it('removes the error once the value is fixed', async () => {
      const { type, leave, alerts } = await open();
      await leave(NAME);
      expect(alerts()).toHaveLength(1);
      await type(NAME, 'Ada Lovelace');
      expect(alerts()).toEqual([]);
    });

    it('ties each error to its field for assistive technology', async () => {
      const { field, leave, root } = await open();
      await leave(NAME);
      const alert = root.querySelector('[role="alert"]') as HTMLElement;
      expect(field(NAME).getAttribute('aria-invalid')).toBe('true');
      expect(field(NAME).getAttribute('aria-describedby')).toBe(alert.id);
    });
  });

  describe('submit', () => {
    it('shows every error and sends nothing when the form is invalid', async () => {
      const { submit, alerts } = await open();
      await submit();
      expect(create).not.toHaveBeenCalled();
      expect(alerts()).toEqual([
        'Le nom complet est obligatoire.',
        "L'adresse e-mail est obligatoire.",
        'La lettre de motivation est obligatoire.',
      ]);
    });

    it('sends the application for this job, stamped with the current time', async () => {
      const { fillValid, submit } = await open();
      await fillValid();
      await submit();

      expect(create).toHaveBeenCalledTimes(1);
      const sent = create.mock.calls[0][0];
      expect(sent).toEqual({ jobId: '1', ...VALID, createdAt: expect.any(String) });
      expect(new Date(sent.createdAt).toISOString()).toBe(sent.createdAt);
    });

    describe('while sending', () => {
      it('disables the button, announces it, and ignores a second submit', async () => {
        create.mockReturnValue(new Subject<Application>());
        const { root, fillValid, submit, submitButton } = await open();
        await fillValid();
        await submit();

        expect(submitButton().disabled).toBe(true);
        expect(submitButton().getAttribute('aria-busy')).toBe('true');

        root.querySelector('form')?.dispatchEvent(new Event('submit'));
        expect(create).toHaveBeenCalledTimes(1);
      });
    });

    describe('on success', () => {
      it('replaces the form with a confirmation and keeps the way back to the jobs', async () => {
        const { root, fillValid, submit } = await open();
        await fillValid();
        await submit();

        expect(root.querySelector('form')).toBeNull();
        expect(root.querySelector('[role="status"]')?.textContent).toContain('Candidature envoyée');
        expect(root.querySelector('a[href="/jobs"]')).not.toBeNull();
      });
    });

    describe('on failure', () => {
      it('announces the failure, keeps what the user typed, and lets them retry', async () => {
        create.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })));
        const { root, field, fillValid, submit, submitButton, alerts } = await open();
        await fillValid();
        await submit();

        expect(alerts()).toEqual(["L'envoi de votre candidature a échoué. Réessayez."]);
        expect(field(NAME).value).toBe(VALID.fullName);
        expect(field(LETTER).value).toBe(VALID.coverLetter);
        expect(submitButton().disabled).toBe(false);

        create.mockReturnValue(of(SAVED));
        await submit();
        expect(create).toHaveBeenCalledTimes(2);
        expect(root.querySelector('[role="status"]')?.textContent).toContain('Candidature envoyée');
      });
    });
  });
});
