import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../core/api';
import { Job } from '../../core/models';
import { JobService } from './job.service';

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

describe('JobService', () => {
  let service: JobService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(JobService);
    http = TestBed.inject(HttpTestingController);
  });

  // Fails the test if a request was made that the test did not expect.
  afterEach(() => http.verify());

  const expectJobsRequest = () => http.expectOne((req) => req.url === `${API_URL}/jobs`);

  describe('getJobs', () => {
    it('asks for every job, newest first, when there is no term', () => {
      let result: readonly Job[] = [];
      service.getJobs().subscribe((jobs) => (result = jobs));

      const req = expectJobsRequest();
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('_sort')).toBe('-publishedAt');
      expect(req.request.params.has('_where')).toBe(false);
      req.flush([JOB]);

      expect(result).toEqual([JOB]);
    });

    it('treats a blank term as no filter', () => {
      service.getJobs('   ').subscribe();

      const req = expectJobsRequest();
      expect(req.request.params.has('_where')).toBe(false);
      req.flush([]);
    });

    it('searches title, company and location with the trimmed term', () => {
      service.getJobs(' angular ').subscribe();

      const req = expectJobsRequest();
      const where = JSON.parse(req.request.params.get('_where') ?? 'null');
      expect(where).toEqual({
        or: [
          { title: { contains: 'angular' } },
          { company: { contains: 'angular' } },
          { location: { contains: 'angular' } },
        ],
      });
      req.flush([]);
    });

    it('keeps the newest-first order when searching', () => {
      service.getJobs('paris').subscribe();

      const req = expectJobsRequest();
      expect(req.request.params.get('_sort')).toBe('-publishedAt');
      req.flush([]);
    });

    it('lets HTTP errors reach the caller', () => {
      let status = 0;
      service.getJobs().subscribe({ error: (error) => (status = error.status) });

      expectJobsRequest().flush('boom', { status: 500, statusText: 'Server Error' });

      expect(status).toBe(500);
    });
  });

  describe('getById', () => {
    it('fetches one job by id', () => {
      let result: Job | undefined;
      service.getById('1').subscribe((job) => (result = job));

      const req = http.expectOne(`${API_URL}/jobs/1`);
      expect(req.request.method).toBe('GET');
      req.flush(JOB);

      expect(result).toEqual(JOB);
    });

    it('errors with 404 when the job does not exist', () => {
      let status = 0;
      service.getById('999').subscribe({ error: (error) => (status = error.status) });

      http
        .expectOne(`${API_URL}/jobs/999`)
        .flush('not found', { status: 404, statusText: 'Not Found' });

      expect(status).toBe(404);
    });
  });
});
