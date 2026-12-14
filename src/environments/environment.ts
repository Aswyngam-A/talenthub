import { Environment } from './environment.model';

// Development talks to json-server (`npm run api`), so nothing is intercepted.
export const environment: Environment = {
  interceptors: [],
};
