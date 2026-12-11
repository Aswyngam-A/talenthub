import db from '../../../db.json';
import { CONTRACT_TYPES, WORK_MODES } from './models';

// Keeps db.json (also served in production from M4) in line with the models.
describe('db.json seed data', () => {
  it('contains 6 jobs', () => {
    expect(db.jobs).toHaveLength(6);
  });

  it('gives every job a unique string id', () => {
    const ids = db.jobs.map((job) => job.id);
    expect(ids.every((id) => typeof id === 'string')).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only uses known contract types and work modes', () => {
    for (const job of db.jobs) {
      expect(CONTRACT_TYPES).toContain(job.contractType);
      expect(WORK_MODES).toContain(job.workMode);
    }
  });

  it('has a coherent salary range and a valid publication date', () => {
    for (const job of db.jobs) {
      expect(job.salaryMin).toBeGreaterThan(0);
      expect(job.salaryMax).toBeGreaterThanOrEqual(job.salaryMin);
      expect(Number.isNaN(Date.parse(job.publishedAt))).toBe(false);
    }
  });

  it('links every application to an existing job', () => {
    const jobIds = new Set(db.jobs.map((job) => job.id));
    for (const application of db.applications) {
      expect(jobIds.has(application.jobId)).toBe(true);
    }
  });
});
