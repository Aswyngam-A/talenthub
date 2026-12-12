import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  {
    path: 'jobs',
    // Lazy: the page code is downloaded only when the route is visited.
    loadComponent: () => import('./features/jobs/jobs-page/jobs-page').then((m) => m.JobsPage),
  },
  {
    path: 'jobs/:id',
    loadComponent: () => import('./features/jobs/job-detail/job-detail').then((m) => m.JobDetail),
  },
  {
    path: 'jobs/:id/apply',
    loadComponent: () =>
      import('./features/applications/apply-page/apply-page').then((m) => m.ApplyPage),
  },
];
