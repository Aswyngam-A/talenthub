import { fakeBackendInterceptor } from '../app/core/fake-backend/fake-backend.interceptor';
import { environment } from './environment';
import { environment as production } from './environment.production';

describe('environments', () => {
  it('leaves the requests to json-server in development', () => {
    expect(environment.interceptors).toEqual([]);
  });

  it('answers the requests with the fake back end in production', () => {
    expect(production.interceptors).toEqual([fakeBackendInterceptor]);
  });
});
