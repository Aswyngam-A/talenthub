import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

export const BUTTON_VARIANTS = ['primary', 'secondary'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

// Enhances a native <button>: keyboard, focus and form behaviour stay native.
@Component({
  selector: 'button[app-button]',
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"button--" + variant()',
    '[type]': 'type()',
    '[disabled]': 'disabled() || loading()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  // Defaults to "button" so a click never submits a surrounding form by accident.
  readonly type = input<'button' | 'submit'>('button');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}
