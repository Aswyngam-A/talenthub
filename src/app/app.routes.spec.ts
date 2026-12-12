import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NEVER, Observable, of } from 'rxjs';
import { routes } from './app.routes';
import { Job } from './core/models';
import { ApplicationService } from './features/applications/application.service';
import { JobService } from './features/jobs/job.service';

describe('routes', () => {
  async function navigate(url: string) {
    const getJobs = (): Observable<readonly Job[]> => of([]);
    // A job that never arrives: these tests only check which page a URL opens.
    const getById = (): Observable<Job> => NEVER;
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: JobService, useValue: { getJobs, getById } },
        { provide: ApplicationService, useValue: {} },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  it('redirects the root to the job list', async () => {
    const harness = await navigate('/');
    expect(TestBed.inject(Router).url).toBe('/jobs');
    expect(harness.routeNativeElement?.tagName).toBe('APP-JOBS-PAGE');
  });

  it('shows the job list at /jobs', async () => {
    const harness = await navigate('/jobs');
    expect(harness.routeNativeElement?.tagName).toBe('APP-JOBS-PAGE');
  });

  it('shows one job at /jobs/:id', async () => {
    const harness = await navigate('/jobs/1');
    expect(harness.routeNativeElement?.tagName).toBe('APP-JOB-DETAIL');
  });

  it('shows the apply form at /jobs/:id/apply', async () => {
    const harness = await navigate('/jobs/1/apply');
    expect(harness.routeNativeElement?.tagName).toBe('APP-APPLY-PAGE');
  });
});
