import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { mergeMap, of, throwError, delay, Observable } from 'rxjs';
import db from '../../../../db.json';
import { API_URL } from '../api';
import { Job, NewApplication } from '../models';

// Pause that makes the loading states visible, like a real network.
const LATENCY_MS = 300;

// What json-server's `_where` receives from JobService: { or: [{ title: { contains } }, …] }.
type SearchClause = Record<string, { contains: string }>;

interface Reply {
  readonly status: number;
  readonly body: unknown;
}

const NOT_FOUND: Reply = { status: 404, body: null };

const jobs = db.jobs as Job[];

// Same rule as json-server: the term is looked for in a field, ignoring case.
const matchesSearch = (job: Job, clauses: readonly SearchClause[]) =>
  clauses.some((clause) =>
    Object.entries(clause).some(([field, { contains }]) =>
      String(job[field as keyof Job])
        .toLowerCase()
        .includes(contains.toLowerCase()),
    ),
  );

const compare = (a: string | number, b: string | number) => (a < b ? -1 : a > b ? 1 : 0);

// `_sort=-field` sorts descending, `_sort=field` ascending, as in json-server.
const sortJobs = (list: readonly Job[], sort: string | null): readonly Job[] => {
  if (!sort) {
    return list;
  }
  const field = sort.replace(/^-/, '') as keyof Job;
  const direction = sort.startsWith('-') ? -1 : 1;
  return [...list].sort(
    (a, b) => direction * compare(a[field] as string | number, b[field] as string | number),
  );
};

const listJobs = (params: HttpParams): Reply => {
  const where = params.get('_where');
  const clauses: readonly SearchClause[] = where ? JSON.parse(where).or : [];
  const found = clauses.length ? jobs.filter((job) => matchesSearch(job, clauses)) : jobs;
  return { status: 200, body: sortJobs(found, params.get('_sort')) };
};

const route = (req: HttpRequest<unknown>): Reply => {
  const [, resource, id] = req.url.slice(API_URL.length).split('/');

  if (resource === 'jobs' && req.method === 'GET') {
    if (!id) {
      return listJobs(req.params);
    }
    const job = jobs.find((candidate) => candidate.id === id);
    return job ? { status: 200, body: job } : NOT_FOUND;
  }
  if (resource === 'applications' && req.method === 'POST' && !id) {
    // Not stored: the candidate side never reads applications back.
    return { status: 201, body: { ...(req.body as NewApplication), id: crypto.randomUUID() } };
  }
  return NOT_FOUND;
};

const respond = (req: HttpRequest<unknown>): Observable<HttpResponse<unknown>> =>
  of(route(req)).pipe(
    delay(LATENCY_MS),
    mergeMap(({ status, body }) =>
      status < 400
        ? of(new HttpResponse({ status, body }))
        : throwError(() => new HttpErrorResponse({ status, url: req.url })),
    ),
  );

// Production back end: answers the calls meant for json-server from db.json, so the app runs online.
export const fakeBackendInterceptor: HttpInterceptorFn = (req, next) =>
  req.url.startsWith(API_URL) ? respond(req) : next(req);
