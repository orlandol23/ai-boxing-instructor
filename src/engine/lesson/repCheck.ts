import { validateFeet, validatePunch, GUARD_WINDOW_MS, PUNCH_WINDOW_MS } from './moveValidator';
import type { LeadSide, PoseSample, Verdict } from './moveValidator';
import type { Check } from './lessons';

/** How long after a call its answer is ready. */
export const VERDICT_DELAY_MS = PUNCH_WINDOW_MS;
/** By this point the hand is back and the base should be settled again. */
const SETTLED_AFTER_MS = 1200;

/** The feet speak first: a jab over crossed feet is not a good jab. */
export function checkRep(
  samples: PoseSample[],
  request: { check: Check; lead: LeadSide; callAt: number }
): Verdict {
  const { check, lead, callAt } = request;
  const between = (from: number, to: number) => samples.filter((s) => s.t >= from && s.t < to);
  const settled = validateFeet(between(callAt + SETTLED_AFTER_MS, callAt + PUNCH_WINDOW_MS), lead);
  if (check === 'feet') return settled;

  const before = validateFeet(between(callAt - GUARD_WINDOW_MS, callAt), lead);
  if (before.kind === 'fix') return before;
  if (settled.kind === 'fix') return settled;

  const punch = validatePunch(samples, { asked: 'jab', lead, callAt });
  if (punch.kind !== 'ok') return punch;
  // Never praise a rep whose feet were out of the picture or unclear.
  return before.kind === 'ok' ? settled : before;
}

/** i18n key of what the coach says about a verdict. */
export function verdictKey(verdict: Verdict): string {
  if (verdict.kind === 'ok') return 'lesson.verdict.ok';
  if (verdict.kind === 'fix') return `lesson.verdict.${verdict.reason}`;
  const name = { body: 'unseenBody', feet: 'unseenFeet', unsure: 'unseenUnsure' }[verdict.reason];
  return `lesson.verdict.${name}`;
}
