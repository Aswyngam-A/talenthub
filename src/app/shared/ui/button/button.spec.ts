import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button, ButtonVariant } from './button';

// Host mimics real usage: a native <button> enhanced by the component.
@Component({
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      app-button
      [variant]="variant()"
      [type]="type()"
      [loading]="loading()"
      [disabled]="disabled()"
      (click)="clicks.update((n) => n + 1)"
    >
      Postuler
    </button>
  `,
})
class Host {
  readonly variant = signal<ButtonVariant>('primary');
  readonly type = signal<'button' | 'submit'>('button');
  readonly loading = signal(false);
  readonly disabled = signal(false);
  readonly clicks = signal(0);
}

describe('Button', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    // Signals flow through OnPush: set, then wait for the render.
    const update = async (change: () => void) => {
      change();
      await fixture.whenStable();
    };
    return { host, button, update };
  }

  it('projects the label', async () => {
    const { button } = await setup();
    expect(button.textContent).toContain('Postuler');
  });

  it('is primary by default', async () => {
    const { button } = await setup();
    expect(button.classList).toContain('button--primary');
  });

  it('switches variant class', async () => {
    const { host, button, update } = await setup();
    await update(() => host.variant.set('secondary'));
    expect(button.classList).toContain('button--secondary');
    expect(button.classList).not.toContain('button--primary');
  });

  it('defaults to type="button" so it never submits a form by accident', async () => {
    const { button } = await setup();
    expect(button.type).toBe('button');
  });

  it('accepts type="submit"', async () => {
    const { host, button, update } = await setup();
    await update(() => host.type.set('submit'));
    expect(button.type).toBe('submit');
  });

  it('is enabled by default', async () => {
    const { button } = await setup();
    expect(button.disabled).toBe(false);
  });

  it('disables the native button when disabled', async () => {
    const { host, button, update } = await setup();
    await update(() => host.disabled.set(true));
    expect(button.disabled).toBe(true);
  });

  it('shows no spinner and no busy state by default', async () => {
    const { button } = await setup();
    expect(button.querySelector('.button__spinner')).toBeNull();
    expect(button.getAttribute('aria-busy')).toBeNull();
  });

  it('shows a spinner, announces busy and blocks clicks while loading', async () => {
    const { host, button, update } = await setup();
    await update(() => host.loading.set(true));
    const spinner = button.querySelector('.button__spinner');
    expect(spinner).not.toBeNull();
    // Decorative: the busy state is announced by aria-busy, not the spinner.
    expect(spinner?.getAttribute('aria-hidden')).toBe('true');
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.disabled).toBe(true);
    button.click();
    expect(host.clicks()).toBe(0);
  });

  it('emits clicks when idle', async () => {
    const { host, button } = await setup();
    button.click();
    expect(host.clicks()).toBe(1);
  });
});
