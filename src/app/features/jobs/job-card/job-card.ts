import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatSalary } from '../../../core/format-salary';
import { Job } from '../../../core/models';
import { Card } from '../../../shared/ui/card/card';
import { Tag } from '../../../shared/ui/tag/tag';

// One job in the list: a summary that links to its detail page.
@Component({
  selector: 'app-job-card',
  imports: [Card, Tag, RouterLink, DatePipe],
  templateUrl: './job-card.html',
  styleUrl: './job-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobCard {
  readonly job = input.required<Job>();

  protected readonly salary = computed(() => {
    const { salaryMin, salaryMax } = this.job();
    return formatSalary(salaryMin, salaryMax);
  });
}
