import { Observable } from 'rxjs';
import { Job, MatchResult } from '../models';

// Contract for every AI call; a real implementation would call our back end.
export abstract class AiService {
  abstract matchJob(job: Job, resumeText: string): Observable<MatchResult>;
}
