import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../../core/api';
import { Job } from '../../core/models';

// Fields the search box looks into.
const SEARCH_FIELDS = ['title', 'company', 'location'] as const;

// Fetches jobs; holds no state, so the page decides how to show loading, error and empty.
@Injectable({ providedIn: 'root' })
export class JobService {
  private readonly http = inject(HttpClient);

  getJobs(term = ''): Observable<readonly Job[]> {
    let params = new HttpParams().set('_sort', '-publishedAt');
    const search = term.trim();
    if (search) {
      const or = SEARCH_FIELDS.map((field) => ({ [field]: { contains: search } }));
      params = params.set('_where', JSON.stringify({ or }));
    }
    return this.http.get<Job[]>(`${API_URL}/jobs`, { params });
  }

  getById(id: string): Observable<Job> {
    return this.http.get<Job>(`${API_URL}/jobs/${id}`);
  }
}
