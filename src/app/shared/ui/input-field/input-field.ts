import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type InputFieldType = 'text' | 'email' | 'tel';

// Unique per instance so each <label for> points at its own input.
let nextId = 0;

// Label, native input and error message, usable with formControl / formControlName.
@Component({
  selector: 'app-input-field',
  templateUrl: './input-field.html',
  styleUrl: './input-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // forwardRef: the class is not defined yet when the decorator runs.
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => InputField), multi: true },
  ],
})
export class InputField implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly type = input<InputFieldType>('text');
  readonly placeholder = input('');
  // A <textarea> for longer text; `type` only applies to the single-line input.
  readonly multiline = input(false, { transform: booleanAttribute });
  // Wording comes from the page; the field only displays it.
  readonly error = input('');

  protected readonly inputId = `input-field-${nextId++}`;
  protected readonly errorId = `${this.inputId}-error`;
  protected readonly value = signal('');
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  protected onInput(value: string): void {
    this.value.set(value);
    this.onChange(value);
  }

  // The methods below are called by Angular's forms API.
  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
