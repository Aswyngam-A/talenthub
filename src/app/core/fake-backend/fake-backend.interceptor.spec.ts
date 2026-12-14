import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import { API_URL } from '../api';
import { Application, Job, NewApplication } from '../models';
import { fakeBackendInterceptor } from './fake-backend.interceptor';

const NEW_APPLICATION: NewApplication = {
  jobId: '1',
  fullName: 'Camille Laurent',
  email: 'camille.laurent@example.com',
  coverLetter: 'Développeuse Angular depuis quatre ans.',
  createdAt: '2026-12-02T18:05:00.000Z',
};

const searchParams = (term: string) => ({
  _sort: '-publishedAt',
  _where: JSON.stringify({
    or: ['title', 'company', 'location'].map((field) => ({ [field]: { contains: term } })),
  }),
});

describe('fakeBackendInterceptor', () => {
  let http: HttpClient;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([fakeBackendInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
  });

  afterEach(() => vi.useRealTimers());

  // Subscribes, lets the fake latency pass, and returns what arrived.
  const answer = <T>(request: Observable<T>) => {
    const outcome: { value?: T; error?: HttpErrorResponse } = {};
    request.subscribe({
      next: (value) => (outcome.value = value),
      error: (error: HttpErrorResponse) => (outcome.error = error),
    });
    vi.runAllTimers();
    return outcome;
  };

  it('answers after a short delay, like a network', () => {
    let arrived = false;
    http.get(`${API_URL}/jobs`).subscribe(() => (arrived = true));

    expect(arrived).toBe(false);
    vi.runAllTimers();
    expect(arrived).toBe(true);
  });

  describe('GET /jobs', () => {
    it('returns every job, newest first', () => {
      const { value } = answer<Job[]>(
        http.get<Job[]>(`${API_URL}/jobs`, { params: { _sort: '-publishedAt' } }),
      );

      expect(value?.map((job) => job.id)).toEqual(['4', '1', '5', '2', '3', '6']);
    });

    it('keeps the stored order when no sort is asked', () => {
      const { value } = answer<Job[]>(http.get<Job[]>(`${API_URL}/jobs`));

      expect(value?.map((job) => job.id)).toEqual(['1', '2', '3', '4', '5', '6']);
    });

    it('finds a term in the company, whatever its case', () => {
      const { value } = answer<Job[]>(
        http.get<Job[]>(`${API_URL}/jobs`, { params: searchParams('NEXALIS') }),
      );

      expect(value?.map((job) => job.id)).toEqual(['1']);
    });

    it('finds a term in the location', () => {
      const { value } = answer<Job[]>(
        http.get<Job[]>(`${API_URL}/jobs`, { params: searchParams('lyon') }),
      );

      expect(value?.map((job) => job.id)).toEqual(['2']);
    });

    it('returns an empty list when nothing matches', () => {
      const { value } = answer<Job[]>(
        http.get<Job[]>(`${API_URL}/jobs`, { params: searchParams('zzz') }),
      );

      expect(value).toEqual([]);
    });
  });

  describe('GET /jobs/:id', () => {
    it('returns the job', () => {
      const { value } = answer<Job>(http.get<Job>(`${API_URL}/jobs/1`));

      expect(value?.company).toBe('Nexalis');
    });

    it('fails with 404 for an unknown id', () => {
      const { error } = answer<Job>(http.get<Job>(`${API_URL}/jobs/999`));

      expect(error?.status).toBe(404);
    });
  });

  describe('POST /applications', () => {
    it('returns the application with a new id', () => {
      const { value } = answer<Application>(
        http.post<Application>(`${API_URL}/applications`, NEW_APPLICATION),
      );

      expect(value).toEqual({ ...NEW_APPLICATION, id: expect.any(String) });
    });

    it('gives each application its own id', () => {
      const first = answer<Application>(
        http.post<Application>(`${API_URL}/applications`, NEW_APPLICATION),
      );
      const second = answer<Application>(
        http.post<Application>(`${API_URL}/applications`, NEW_APPLICATION),
      );

      expect(first.value?.id).not.toBe(second.value?.id);
    });
  });

  it('fails with 404 on a route the API does not have', () => {
    const { error } = answer(http.get(`${API_URL}/unknown`));

    expect(error?.status).toBe(404);
  });

  it('lets requests to other hosts through', () => {
    http.get('https://example.com/data').subscribe();

    TestBed.inject(HttpTestingController).expectOne('https://example.com/data').flush({});
  });
});
