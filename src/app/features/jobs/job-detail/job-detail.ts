import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { formatSalary } from '../../../core/format-salary';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { Tag } from '../../../shared/ui/tag/tag';
import { JobService } from '../job.service';
import { JobState, loadJob } from '../job-state';
import { JobMatch } from '../job-match/job-match';

// One job in full; owns loading, not found and error, the service only fetches.
@Component({
  selector: 'app-job-detail',
  imports: [Button, Card, Tag, RouterLink, DatePipe, JobMatch],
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
      switchMap((id) => loadJob(this.jobService.getById(id))),
    ),
    { initialValue: { status: 'loading' } as JobState },
  );
}
