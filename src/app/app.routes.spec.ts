import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of } from 'rxjs';
import { routes } from './app.routes';
import { Job } from './core/models';
import { JobService } from './features/jobs/job.service';

describe('routes', () => {
  async function navigate(url: string) {
    const getJobs = (): Observable<readonly Job[]> => of([]);
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: JobService, useValue: { getJobs } }],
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
});
