import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Tag, TagVariant } from './tag';

// Host mimics real usage: a label projected into the tag.
@Component({
  imports: [Tag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-tag [variant]="variant()">CDI</app-tag>`,
})
class Host {
  readonly variant = signal<TagVariant>('cyan');
}

describe('Tag', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const tag = fixture.nativeElement.querySelector('app-tag') as HTMLElement;
    // Signals flow through OnPush: change, then wait for the render.
    const update = async (change: () => void) => {
      change();
      await fixture.whenStable();
    };
    return { host, tag, update };
  }

  it('projects the label', async () => {
    const { tag } = await setup();
    expect(tag.textContent).toContain('CDI');
  });

  it('is cyan by default', async () => {
    const { tag } = await setup();
    expect(tag.classList).toContain('tag--cyan');
  });

  it.each(['blue', 'green'] as const)('switches to the %s variant', async (variant) => {
    const { host, tag, update } = await setup();
    await update(() => host.variant.set(variant));
    expect(tag.classList).toContain(`tag--${variant}`);
    expect(tag.classList).not.toContain('tag--cyan');
  });
});
