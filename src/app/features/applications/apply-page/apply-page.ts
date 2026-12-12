import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { NewApplication } from '../../../core/models';
import { Button } from '../../../shared/ui/button/button';
import { Card } from '../../../shared/ui/card/card';
import { InputField } from '../../../shared/ui/input-field/input-field';
import { JobService } from '../../jobs/job.service';
import { JobState, loadJob } from '../../jobs/job-state';
import { ApplicationService } from '../application.service';

type SubmitState = 'idle' | 'sending' | 'sent' | 'failed';
type FieldName = 'fullName' | 'email' | 'coverLetter';

const MIN_COVER_LETTER_LENGTH = 20;

// French message for each field and each validator error.
const ERROR_MESSAGES: Record<FieldName, Record<string, string>> = {
  fullName: { required: 'Le nom complet est obligatoire.' },
  email: {
    required: "L'adresse e-mail est obligatoire.",
    email: 'Saisissez une adresse e-mail valide.',
  },
  coverLetter: {
    required: 'La lettre de motivation est obligatoire.',
    minlength: `La lettre de motivation doit faire au moins ${MIN_COVER_LETTER_LENGTH} caractères.`,
  },
};

// Application form for one job; owns validation and the sending state, the services only fetch.
@Component({
  selector: 'app-apply-page',
  imports: [ReactiveFormsModule, RouterLink, Button, Card, InputField],
  templateUrl: './apply-page.html',
  styleUrl: './apply-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplyPage {
  private readonly jobService = inject(JobService);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly applicationService = inject(ApplicationService);

  // Bound from the :id URL segment by the router.
  readonly id = input.required<string>();

  protected readonly job = toSignal(
    toObservable(this.id).pipe(switchMap((id) => loadJob(this.jobService.getById(id)))),
    { initialValue: { status: 'loading' } as JobState },
  );

  protected readonly form = this.formBuilder.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    coverLetter: ['', [Validators.required, Validators.minLength(MIN_COVER_LETTER_LENGTH)]],
  });

  protected readonly submitState = signal<SubmitState>('idle');

  // Message to show under a field, or '' when there is nothing to say.
  protected errorMessage(field: FieldName): string {
    const control = this.form.controls[field];
    if (control.valid || control.untouched) {
      return '';
    }
    const key = Object.keys(control.errors ?? {})[0];
    return ERROR_MESSAGES[field][key] ?? '';
  }

  protected submit(): void {
    // A second submit while sending would post the application twice.
    if (this.submitState() === 'sending') {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitState.set('sending');
    const application: NewApplication = {
      jobId: this.id(),
      ...this.form.getRawValue(),
      createdAt: new Date().toISOString(),
    };
    this.applicationService.create(application).subscribe({
      next: () => this.submitState.set('sent'),
      error: () => this.submitState.set('failed'),
    });
  }
}
