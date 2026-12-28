import type { LeadSide } from '../engine/lesson/moveValidator';
import { MISTAKE_RUNS, PERSONAL_RUNS } from '../engine/lesson/accuracy';
import type { AccuracyRun, RunResults, VerdictCount } from '../engine/lesson/accuracy';
import type { StorageLike } from './historyStore';

/**
 * Lesson preferences and feedback measurements, local-first like the other
 * stores. Only counts are kept: no image and no body points.
 */
export interface LessonProfile {
  lead: LeadSide;
  personal: RunResults;
}

export interface LessonDocument {
  schemaVersion: number;
  /** Mistakes measured on any adult of this device. */
  shared: RunResults;
  profiles: Record<string, LessonProfile>;
}

export const LESSON_SCHEMA_VERSION = 1;
export const LESSON_STORAGE_KEY = 'boxing-ai:lesson';

const emptyDocument = (): LessonDocument => ({
  schemaVersion: LESSON_SCHEMA_VERSION,
  shared: {},
  profiles: {},
});

const defaultProfile = (): LessonProfile => ({ lead: 'left', personal: {} });

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

function sanitizeRuns(raw: unknown, allowed: readonly AccuracyRun[]): RunResults {
  if (!isRecord(raw)) return {};
  const runs: RunResults = {};
  for (const run of allowed) {
    const count = raw[run];
    if (!isRecord(count)) continue;
    const { ok, fix, unseen } = count;
    if (isCount(ok) && isCount(fix) && isCount(unseen)) runs[run] = { ok, fix, unseen };
  }
  return runs;
}

/** A corrupted or future document becomes an empty one: nothing is graded. */
export function migrateLesson(raw: unknown): LessonDocument {
  if (!isRecord(raw) || raw.schemaVersion !== LESSON_SCHEMA_VERSION) return emptyDocument();
  const profiles: Record<string, LessonProfile> = {};
  for (const [id, value] of Object.entries(isRecord(raw.profiles) ? raw.profiles : {})) {
    if (!isRecord(value)) continue;
    profiles[id] = {
      lead: value.lead === 'right' ? 'right' : 'left',
      personal: sanitizeRuns(value.personal, PERSONAL_RUNS),
    };
  }
  return { ...emptyDocument(), shared: sanitizeRuns(raw.shared, MISTAKE_RUNS), profiles };
}

export function loadLesson(storage: StorageLike | null = browserStorage()): LessonDocument {
  try {
    return migrateLesson(JSON.parse(storage?.getItem(LESSON_STORAGE_KEY) ?? 'null'));
  } catch {
    return emptyDocument();
  }
}

export function saveLesson(doc: LessonDocument, storage: StorageLike | null = browserStorage()): void {
  try {
    storage?.setItem(LESSON_STORAGE_KEY, JSON.stringify(doc));
  } catch {
    // Storage full or blocked: the lesson still runs, it just forgets.
  }
}

export const lessonProfile = (doc: LessonDocument, profileId: string): LessonProfile =>
  doc.profiles[profileId] ?? defaultProfile();

export function withLead(doc: LessonDocument, profileId: string, lead: LeadSide): LessonDocument {
  const profile = lessonProfile(doc, profileId);
  // Measured with the other foot in front, so it no longer says anything.
  const personal = profile.lead === lead ? profile.personal : {};
  return { ...doc, profiles: { ...doc.profiles, [profileId]: { lead, personal } } };
}

export function withRun(
  doc: LessonDocument,
  profileId: string,
  run: AccuracyRun,
  count: VerdictCount
): LessonDocument {
  if (MISTAKE_RUNS.includes(run)) return { ...doc, shared: { ...doc.shared, [run]: count } };
  const profile = lessonProfile(doc, profileId);
  const personal = { ...profile.personal, [run]: count };
  return { ...doc, profiles: { ...doc.profiles, [profileId]: { ...profile, personal } } };
}

function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
