import { describe, expect, it } from 'vitest';
import { MISTAKE_RUNS, canGrade, countVerdict, emptyCount, runPassed } from '../accuracy';
import type { RunResults } from '../accuracy';

const goodJabs = { ok: 15, fix: 1, unseen: 4 };
const caughtMistakes = { ok: 1, fix: 12, unseen: 7 };
const allMistakes: RunResults = Object.fromEntries(MISTAKE_RUNS.map((run) => [run, caughtMistakes]));

describe('runPassed', () => {
  it('good jabs allow one wrong correction and need twelve answers', () => {
    expect(runPassed('right', goodJabs)).toBe(true);
    expect(runPassed('right', { ok: 14, fix: 2, unseen: 4 })).toBe(false);
    expect(runPassed('right', { ok: 10, fix: 1, unseen: 9 })).toBe(false);
  });

  it('mistakes allow one wrong "good"', () => {
    expect(runPassed('guardDrop', caughtMistakes)).toBe(true);
    expect(runPassed('guardDrop', { ok: 2, fix: 18, unseen: 0 })).toBe(false);
  });

  it('an unfinished run never passes', () => {
    expect(runPassed('right', { ok: 12, fix: 0, unseen: 0 })).toBe(false);
  });
});

describe('canGrade', () => {
  it('needs this person’s good jabs and every mistake', () => {
    expect(canGrade({ right: goodJabs }, allMistakes)).toBe(true);
    expect(canGrade({}, allMistakes)).toBe(false);
    expect(canGrade({ right: goodJabs }, { ...allMistakes, feetNarrow: undefined })).toBe(false);
  });
});

it('countVerdict adds to the matching column', () => {
  const count = countVerdict(emptyCount(), { kind: 'fix', reason: 'feetNarrow' });
  expect(count).toEqual({ ok: 0, fix: 1, unseen: 0 });
});
