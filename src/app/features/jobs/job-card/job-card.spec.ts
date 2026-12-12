import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Job } from '../../../core/models';
import { JobCard } from './job-card';

const JOB: Job = {
  id: '1',
  title: 'Développeur Front-End Angular',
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
};

describe('JobCard', () => {
  async function setup(job: Job = JOB) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', job);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return { root, text: root.textContent ?? '' };
  }

  it('shows the title, the company and the location', async () => {
    const { text } = await setup();
    expect(text).toContain('Développeur Front-End Angular');
    expect(text).toContain('Nexalis');
    expect(text).toContain('Paris');
  });

  it('links the title to the job detail page', async () => {
    const { root } = await setup();
    const link = root.querySelector('a') as HTMLAnchorElement;
    expect(link.textContent).toContain('Développeur Front-End Angular');
    expect(link.getAttribute('href')).toBe('/jobs/1');
  });

  it('shows the contract type and the work mode as tags', async () => {
    const { root } = await setup();
    const tags = Array.from(root.querySelectorAll('app-tag')).map((tag) => tag.textContent?.trim());
    expect(tags).toEqual(['CDI', 'Hybride']);
  });

  it('shows the salary range in euros', async () => {
    const { text } = await setup();
    // `\s` also matches the non-breaking spaces used by French number formatting.
    expect(text).toMatch(/45\s000\s–\s55\s000\s€/);
  });

  it('shows one amount when the salary is fixed', async () => {
    const { text } = await setup({ ...JOB, salaryMin: 7200, salaryMax: 7200 });
    expect(text).toMatch(/7\s200\s€/);
    expect(text).not.toContain('–');
  });

  it('shows the publication date', async () => {
    const { root } = await setup();
    const time = root.querySelector('time') as HTMLTimeElement;
    expect(time.getAttribute('datetime')).toBe('2026-12-01T09:00:00.000Z');
    expect(time.textContent?.trim()).toBe('01/12/2026');
  });
});
