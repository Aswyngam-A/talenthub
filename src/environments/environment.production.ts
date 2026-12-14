import { fakeBackendInterceptor } from '../app/core/fake-backend/fake-backend.interceptor';
import { Environment } from './environment.model';

// Replaces environment.ts in the production build: there is no json-server online.
export const environment: Environment = {
  interceptors: [fakeBackendInterceptor],
};
