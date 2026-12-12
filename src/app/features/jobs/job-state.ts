import { HttpErrorResponse } from '@angular/common/http';
import { catchError, map, Observable, of, startWith } from 'rxjs';
import { Job } from '../../core/models';

// One value for a page's states, so the template can never show two at once.
export type JobState =
  | { readonly status: 'loading' }
  | { readonly status: 'notFound' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly job: Job };

const NOT_FOUND = 404;

// A missing job is a different case from a failing server.
function failureState(error: unknown): JobState {
  const missing = error instanceof HttpErrorResponse && error.status === NOT_FOUND;
  return { status: missing ? 'notFound' : 'error' };
}

// Turns one job request into the stream of states a page displays.
export function loadJob(request$: Observable<Job>): Observable<JobState> {
  return request$.pipe(
    map((job): JobState => ({ status: 'ready', job })),
    startWith<JobState>({ status: 'loading' }),
    catchError((error: unknown) => of(failureState(error))),
  );
}
