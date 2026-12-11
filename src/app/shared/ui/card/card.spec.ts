import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Card } from './card';

// Host mimics real usage: any markup projected into the card.
@Component({
  imports: [Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-card>
      <h2>Développeur Angular</h2>
      <p>Paris, CDI</p>
    </app-card>
  `,
})
class Host {}

describe('Card', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('app-card') as HTMLElement;
  }

  it('projects its content, markup included', async () => {
    const card = await setup();
    expect(card.querySelector('h2')?.textContent).toContain('Développeur Angular');
    expect(card.querySelector('p')?.textContent).toContain('Paris, CDI');
  });

  it('adds no semantics of its own, so the page picks the right element', async () => {
    const card = await setup();
    expect(card.getAttribute('role')).toBeNull();
    expect(card.getAttribute('tabindex')).toBeNull();
  });
});
