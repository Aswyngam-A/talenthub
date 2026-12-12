import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { formatSalary } from '../../../core/format-salary';
import { Job } from '../../../core/models';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { Tag } from '../../../shared/ui/tag/tag';
import { JobService } from '../job.service';

// One value for the page's states, so the template can never show two at once.
export type JobDetailState =
  | { readonly status: 'loading' }
  | { readonly status: 'notFound' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly job: Job };

const NOT_FOUND = 404;

// A missing job is a different case from a failing server.
function failureState(error: unknown): JobDetailState {
  const missing = error instanceof HttpErrorResponse && error.status === NOT_FOUND;
  return { status: missing ? 'notFound' : 'error' };
}

// One job in full; owns loading, not found and error, the service only fetches.
@Component({
  selector: 'app-job-detail',
  imports: [Button, Card, Tag, RouterLink, DatePipe],
  templateUrl: './job-detail.html',
  styleUrl: './job-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobDetail {
  private readonly jobService = inject(JobService);

  // Bound from the :id URL segment by the router.
  readonly id = input.required<string>();

  protected readonly formatSalary = formatSalary;

  protected readonly state = toSignal(
    toObservable(this.id).pipe(
      // A new id cancels the request still running for the previous one.
      switchMap((id) =>
        this.jobService.getById(id).pipe(
          map((job): JobDetailState => ({ status: 'ready', job })),
          startWith<JobDetailState>({ status: 'loading' }),
          catchError((error: unknown) => of(failureState(error))),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as JobDetailState },
  );
}
