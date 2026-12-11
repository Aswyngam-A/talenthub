import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Root shell: hosts the routed page.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  // Explicit, even though OnPush is the default.
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
