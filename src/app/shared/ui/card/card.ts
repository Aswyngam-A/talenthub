import { ChangeDetectionStrategy, Component } from '@angular/core';

// Visual container only: the page picks the semantics (list item, link, article).
@Component({
  selector: 'app-card',
  template: '<ng-content />',
  styleUrl: './card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Card {}
