import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { InputField, InputFieldType } from './input-field';

// Host mimics real usage: the field bound to a typed reactive FormControl.
@Component({
  imports: [InputField, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-input-field
      [formControl]="control"
      label="Email"
      placeholder="vous@exemple.fr"
      [type]="type()"
      [multiline]="multiline()"
      [error]="error()"
    />
  `,
})
class Host {
  readonly control = new FormControl('', { nonNullable: true });
  readonly type = signal<InputFieldType>('text');
  readonly multiline = signal(false);
  readonly error = signal('');
}

describe('InputField', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input') as HTMLInputElement;
    const label = root.querySelector('label') as HTMLLabelElement;
    // Signals flow through OnPush: change, then wait for the render.
    const update = async (change: () => void) => {
      change();
      await fixture.whenStable();
    };
    return { fixture, host, root, input, label, update };
  }

  it('links the label to the input', async () => {
    const { input, label } = await setup();
    expect(label.textContent).toContain('Email');
    expect(input.id).not.toBe('');
    expect(label.htmlFor).toBe(input.id);
  });

  it('gives each field its own id', async () => {
    const first = await setup();
    const second = await setup();
    expect(first.input.id).not.toBe(second.input.id);
  });

  it('forwards placeholder and type to the native input', async () => {
    const { host, input, update } = await setup();
    expect(input.placeholder).toBe('vous@exemple.fr');
    expect(input.type).toBe('text');
    await update(() => host.type.set('email'));
    expect(input.type).toBe('email');
  });

  it('shows the control value in the input', async () => {
    const { host, input, update } = await setup();
    await update(() => host.control.setValue('ada@exemple.fr'));
    expect(input.value).toBe('ada@exemple.fr');
  });

  it('writes what the user types back to the control', async () => {
    const { host, input } = await setup();
    input.value = 'grace@exemple.fr';
    input.dispatchEvent(new Event('input'));
    expect(host.control.value).toBe('grace@exemple.fr');
  });

  it('marks the control as touched on blur', async () => {
    const { host, input } = await setup();
    expect(host.control.touched).toBe(false);
    input.dispatchEvent(new Event('blur'));
    expect(host.control.touched).toBe(true);
  });

  it('disables the input when the control is disabled', async () => {
    const { host, input, update } = await setup();
    expect(input.disabled).toBe(false);
    await update(() => host.control.disable());
    expect(input.disabled).toBe(true);
  });

  it('shows no error by default', async () => {
    const { input, root } = await setup();
    expect(root.querySelector('[role="alert"]')).toBeNull();
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('announces the error and ties it to the input', async () => {
    const { host, input, root, update } = await setup();
    await update(() => host.error.set('Email requis'));
    const alert = root.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.textContent).toContain('Email requis');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(alert.id);
  });

  describe('multiline', () => {
    async function setupMultiline() {
      const setupResult = await setup();
      await setupResult.update(() => setupResult.host.multiline.set(true));
      const textarea = setupResult.root.querySelector('textarea') as HTMLTextAreaElement;
      return { ...setupResult, textarea };
    }

    it('renders a textarea instead of an input', async () => {
      const { root, textarea } = await setupMultiline();
      expect(textarea).not.toBeNull();
      expect(root.querySelector('input')).toBeNull();
    });

    it('links the label to the textarea and forwards the placeholder', async () => {
      const { label, textarea } = await setupMultiline();
      expect(textarea.id).not.toBe('');
      expect(label.htmlFor).toBe(textarea.id);
      expect(textarea.placeholder).toBe('vous@exemple.fr');
    });

    it('shows the control value and writes typing back to the control', async () => {
      const { host, textarea, update } = await setupMultiline();
      await update(() => host.control.setValue('Bonjour'));
      expect(textarea.value).toBe('Bonjour');

      textarea.value = 'Bonjour,\nje candidate.';
      textarea.dispatchEvent(new Event('input'));
      expect(host.control.value).toBe('Bonjour,\nje candidate.');
    });

    it('marks the control as touched on blur and disables with it', async () => {
      const { host, textarea, update } = await setupMultiline();
      textarea.dispatchEvent(new Event('blur'));
      expect(host.control.touched).toBe(true);
      await update(() => host.control.disable());
      expect(textarea.disabled).toBe(true);
    });

    it('announces the error and ties it to the textarea', async () => {
      const { host, root, textarea, update } = await setupMultiline();
      await update(() => host.error.set('Lettre requise'));
      const alert = root.querySelector('[role="alert"]') as HTMLElement;
      expect(alert.textContent).toContain('Lettre requise');
      expect(textarea.getAttribute('aria-invalid')).toBe('true');
      expect(textarea.getAttribute('aria-describedby')).toBe(alert.id);
    });
  });
});
