import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../../core/api';
import { Application, NewApplication } from '../../core/models';

// Saves applications; the page decides how to show sending, success and failure.
@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private readonly http = inject(HttpClient);

  create(application: NewApplication): Observable<Application> {
    return this.http.post<Application>(`${API_URL}/applications`, application);
  }
}
