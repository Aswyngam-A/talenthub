import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  {
    path: 'jobs',
    // Lazy: the page code is downloaded only when the route is visited.
    loadComponent: () => import('./features/jobs/jobs-page/jobs-page').then((m) => m.JobsPage),
  },
];
