import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, from, map, Observable, of, startWith, switchMap } from 'rxjs';
import { AiService } from '../../../core/ai/ai.service';
import { Job, MatchResult } from '../../../core/models';
import { Tag } from '../../../shared/ui/tag/tag';

type MatchState =
  | { readonly status: 'idle' }
  | { readonly status: 'analyzing' }
  | { readonly status: 'invalidFile' }
  | { readonly status: 'error' }
  | { readonly status: 'done'; readonly result: MatchResult };

const IDLE: MatchState = { status: 'idle' };
// Only plain text can be read in the browser without a parsing library.
const RESUME_EXTENSIONS = ['.txt', '.md'];

// "Is this job for me?": reads the candidate's resume and asks the AI how well it fits.
@Component({
  selector: 'app-job-match',
  imports: [Tag],
  templateUrl: './job-match.html',
  styleUrl: './job-match.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobMatch {
  private readonly aiService = inject(AiService);

  readonly job = input.required<Job>();

  protected readonly acceptedExtensions = RESUME_EXTENSIONS.join(',');
  private readonly file = signal<File | null>(null);

  protected readonly state = toSignal(
    toObservable(this.file).pipe(
      // A new file cancels the analysis still running for the previous one.
      switchMap((file) => (file ? this.analyze(file) : of(IDLE))),
    ),
    { initialValue: IDLE },
  );

  protected select(files: FileList | null): void {
    this.file.set(files?.[0] ?? null);
  }

  private analyze(file: File): Observable<MatchState> {
    if (!RESUME_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension))) {
      return of({ status: 'invalidFile' });
    }
    return from(file.text()).pipe(
      switchMap((text) => this.aiService.matchJob(this.job(), text)),
      map((result): MatchState => ({ status: 'done', result })),
      startWith<MatchState>({ status: 'analyzing' }),
      catchError(() => of<MatchState>({ status: 'error' })),
    );
  }
}
