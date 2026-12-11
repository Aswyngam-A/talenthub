import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export const TAG_VARIANTS = ['cyan', 'blue', 'green'] as const;
export type TagVariant = (typeof TAG_VARIANTS)[number];

// Static label; colour comes from the variant class on the host.
@Component({
  selector: 'app-tag',
  template: '<ng-content />',
  styleUrl: './tag.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"tag--" + variant()' },
})
export class Tag {
  readonly variant = input<TagVariant>('cyan');
}
