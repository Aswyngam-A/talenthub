// Domain models shared by all features.

// `as const` lists are usable at runtime (tests, filters) and as union types.
export const CONTRACT_TYPES = ['CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

export const WORK_MODES = ['Sur site', 'Hybride', 'Télétravail'] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export interface Job {
  // String ids: json-server generates them.
  readonly id: string;
  readonly title: string;
  readonly company: string;
  readonly location: string;
  readonly contractType: ContractType;
  readonly workMode: WorkMode;
  // Gross annual salary, in euros.
  readonly salaryMin: number;
  readonly salaryMax: number;
  readonly description: string;
  readonly requirements: readonly string[];
  readonly tags: readonly string[];
  // ISO 8601 date, formatted in templates.
  readonly publishedAt: string;
}

export interface Application {
  readonly id: string;
  readonly jobId: string;
  readonly fullName: string;
  readonly email: string;
  readonly coverLetter: string;
  readonly createdAt: string;
}

// What the apply form sends; the server assigns the id.
export type NewApplication = Omit<Application, 'id'>;
