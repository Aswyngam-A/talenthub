import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Job } from '../../../core/models';
import { InputField } from '../../../shared/ui/input-field/input-field';
import { JobService } from '../job.service';
import { JobCard } from '../job-card/job-card';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';

const SEARCH_DEBOUNCE_MS = 300;

// One value for the four states, so the template can never show two at once.
export type JobsState =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly jobs: readonly Job[] };

// Job list with a search box; owns loading, error and empty, the service only fetches.
@Component({
  selector: 'app-jobs-page',
  imports: [ReactiveFormsModule, InputField, JobCard],
  templateUrl: './jobs-page.html',
  styleUrl: './jobs-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobsPage {
  private readonly jobService = inject(JobService);

  protected readonly search = new FormControl('', { nonNullable: true });

  protected readonly state = toSignal(
    this.search.valueChanges.pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      startWith(''),
      distinctUntilChanged(),
      switchMap((term) =>
        this.jobService.getJobs(term).pipe(
          map((jobs): JobsState => ({ status: 'ready', jobs })),
          startWith<JobsState>({ status: 'loading' }),
          catchError(() => of<JobsState>({ status: 'error' })),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as JobsState },
  );
}
