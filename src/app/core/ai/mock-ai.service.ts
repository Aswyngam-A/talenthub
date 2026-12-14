import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { Job, MatchResult } from '../models';
import { AiService } from './ai.service';

const LATENCY_MS = 800;
const HIGH_SCORE = 70;
const MEDIUM_SCORE = 40;

// Letters and digits around a skill would make it part of another word ("Java" in "JavaScript").
function containsSkill(text: string, skill: string): boolean {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu').test(text);
}

function summarize(score: number): string {
  if (score >= HIGH_SCORE) {
    return 'Votre profil correspond bien à ce poste.';
  }
  return score >= MEDIUM_SCORE
    ? 'Votre profil correspond en partie à ce poste.'
    : 'Votre profil correspond peu à ce poste.';
}

// Stand-in for the real AI: a keyword match with a fake delay, no network.
@Injectable()
export class MockAiService extends AiService {
  matchJob(job: Job, resumeText: string): Observable<MatchResult> {
    const matched = job.tags.filter((tag) => containsSkill(resumeText, tag));
    const missing = job.tags.filter((tag) => !matched.includes(tag));
    const score = job.tags.length ? Math.round((matched.length / job.tags.length) * 100) : 0;

    return of({ score, matched, missing, summary: summarize(score) }).pipe(delay(LATENCY_MS));
  }
}
