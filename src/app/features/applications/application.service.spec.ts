import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../core/api';
import { Application, NewApplication } from '../../core/models';
import { ApplicationService } from './application.service';

const NEW_APPLICATION: NewApplication = {
  jobId: '1',
  fullName: 'Ada Lovelace',
  email: 'ada@exemple.fr',
  coverLetter: 'Je souhaite rejoindre votre équipe.',
  createdAt: '2026-12-12T10:00:00.000Z',
};

describe('ApplicationService', () => {
  let service: ApplicationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApplicationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('create', () => {
    it('posts the application and returns the saved one with its id', () => {
      let result: Application | undefined;
      service.create(NEW_APPLICATION).subscribe((application) => (result = application));

      const req = http.expectOne(`${API_URL}/applications`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(NEW_APPLICATION);
      req.flush({ id: '7', ...NEW_APPLICATION });

      expect(result).toEqual({ id: '7', ...NEW_APPLICATION });
    });

    it('lets HTTP errors reach the caller', () => {
      let status = 0;
      service.create(NEW_APPLICATION).subscribe({ error: (error) => (status = error.status) });

      http
        .expectOne(`${API_URL}/applications`)
        .flush('boom', { status: 500, statusText: 'Server Error' });

      expect(status).toBe(500);
    });
  });
});
