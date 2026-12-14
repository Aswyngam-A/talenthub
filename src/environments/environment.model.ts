import { HttpInterceptorFn } from '@angular/common/http';

// What changes between the development and the production build.
export interface Environment {
  // Interceptors added to HttpClient.
  readonly interceptors: HttpInterceptorFn[];
}
