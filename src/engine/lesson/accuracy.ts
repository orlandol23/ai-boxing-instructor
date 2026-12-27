import type { Verdict } from './moveValidator';

/**
 * The feedback has to earn the right to grade.
 *
 * Someone performs a known set (20 good jabs, 20 with a known mistake) and
 * the verdicts are counted. More than one wrong answer in 20 and the lesson
 * keeps teaching, but does not grade.
 */

export type AccuracyRun = 'right' | 'still' | 'guardDrop' | 'noReturn' | 'feetNarrow';

export const RUN_LENGTH = 20;
export const MAX_WRONG = 1;
export const MIN_ANSWERED = 12;

/** Good jabs are measured on each person; mistakes, on any adult. */
export const PERSONAL_RUNS: readonly AccuracyRun[] = ['right'];
export const MISTAKE_RUNS: readonly AccuracyRun[] = ['still', 'guardDrop', 'noReturn', 'feetNarrow'];

export interface VerdictCount {
  ok: number;
  fix: number;
  unseen: number;
}

export const emptyCount = (): VerdictCount => ({ ok: 0, fix: 0, unseen: 0 });

export const countVerdict = (count: VerdictCount, verdict: Verdict): VerdictCount => ({
  ...count,
  [verdict.kind]: count[verdict.kind] + 1,
});

export const totalOf = ({ ok, fix, unseen }: VerdictCount): number => ok + fix + unseen;

export function runPassed(run: AccuracyRun, count: VerdictCount): boolean {
  if (totalOf(count) < RUN_LENGTH) return false;
  if (run === 'right') return count.fix <= MAX_WRONG && count.ok + count.fix >= MIN_ANSWERED;
  return count.ok <= MAX_WRONG;
}

export type RunResults = Partial<Record<AccuracyRun, VerdictCount>>;

/** Grades are on only when this person's good jabs and every mistake passed. */
export function canGrade(personal: RunResults, shared: RunResults): boolean {
  const passed = (results: RunResults) => (run: AccuracyRun) => {
    const count = results[run];
    return count !== undefined && runPassed(run, count);
  };
  return PERSONAL_RUNS.every(passed(personal)) && MISTAKE_RUNS.every(passed(shared));
}
