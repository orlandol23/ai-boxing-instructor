import { beforeAll, describe, expect, it } from 'vitest';
import { PoseLandmark } from '../../types';
import { validateFeet, validatePunch } from '../moveValidator';
import type { Verdict } from '../moveValidator';
import { checkRep, verdictKey } from '../repCheck';
import { CALL_AT, seeded, simulateRep } from './simulatedBody';
import type { SimulatedRep } from './simulatedBody';

/**
 * Error rates on the simulated body. The limits leave some room over what was
 * measured, so they catch a regression without pinning the noise. They say
 * nothing about real people: the accuracy page measures that.
 */

const REPS = 200;

function rates(rep: SimulatedRep, seed = 2027) {
  const random = seeded(seed);
  const verdicts: Verdict[] = Array.from({ length: REPS }, () => {
    const { samples, lead } = simulateRep(random, { thrown: 'jab', ...rep });
    return checkRep(samples, { check: 'jab', lead, callAt: CALL_AT });
  });
  const share = (match: (v: Verdict) => boolean) => verdicts.filter(match).length / REPS;
  return {
    ok: share((v) => v.kind === 'ok'),
    fix: share((v) => v.kind === 'fix'),
    fixedBy: (reason: string) => share((v) => v.kind === 'fix' && v.reason === reason),
  };
}

describe('a good jab', () => {
  it('is confirmed almost always on a good picture', () => {
    const { ok, fix } = rates({ quality: 'good' });
    expect(ok).toBeGreaterThan(0.95);
    expect(fix).toBeLessThan(0.02);
  });

  it('is confirmed most times on an average picture and rarely corrected', () => {
    for (const cameraYaw of [10, 30]) {
      const { ok, fix } = rates({ quality: 'medium', cameraYaw });
      expect(ok).toBeGreaterThan(0.6);
      expect(fix).toBeLessThan(0.05);
    }
  });
});

describe('no praise for anything else', () => {
  it.each<[string, SimulatedRep]>([
    ['nothing thrown', { thrown: null }],
    ['only swaying', { thrown: null, fault: 'sway' }],
    ['a cross', { thrown: 'cross' }],
    ['a lead hook', { thrown: 'lead_hook' }],
    ['the other hand down', { fault: 'guardDrop' }],
    ['feet crossed', { feet: 'crossed' }],
    ['feet together', { feet: 'narrow' }],
    ['feet side by side', { feet: 'square' }],
  ])('%s', (_, rep) => {
    expect(rates(rep).ok).toBeLessThan(0.03);
  });

  it('a hand left out or a short punch slips through less than one time in ten', () => {
    expect(rates({ fault: 'noReturn' }).ok).toBeLessThan(0.1);
    expect(rates({ fault: 'short' }).ok).toBeLessThan(0.1);
  });

  it('a poor picture is never praised', () => {
    expect(rates({ quality: 'poor' }).ok).toBeLessThan(0.02);
  });
});

describe('the correction names the right mistake', () => {
  it.each<[string, SimulatedRep, number]>([
    ['guardDrop', { fault: 'guardDrop' }, 0.7],
    ['noReturn', { fault: 'noReturn' }, 0.65],
    ['feetCrossed', { feet: 'crossed' }, 0.9],
    ['feetNarrow', { feet: 'narrow' }, 0.9],
    ['feetSquare', { feet: 'square' }, 0.7],
  ])('%s', (reason, rep, atLeast) => {
    expect(rates(rep).fixedBy(reason)).toBeGreaterThan(atLeast);
  });
});

describe('what cannot be seen', () => {
  let rep: ReturnType<typeof simulateRep>;
  beforeAll(() => {
    rep = simulateRep(seeded(7), { thrown: 'jab', quality: 'good' });
  });

  it('feet out of the picture stop the praise and say why', () => {
    const samples = rep.samples.map((s) => ({
      ...s,
      world: s.world.map((l, i) => (i >= PoseLandmark.LEFT_ANKLE ? { ...l, visibility: 0.1 } : l)),
    }));
    expect(checkRep(samples, { check: 'jab', lead: rep.lead, callAt: CALL_AT })).toEqual({
      kind: 'unseen',
      reason: 'feet',
    });
  });

  it('no frames at all is unseen, not wrong', () => {
    const request = { asked: 'jab', lead: 'left', callAt: 0 } as const;
    expect(validatePunch([], request)).toEqual({ kind: 'unseen', reason: 'body' });
    expect(validateFeet([], 'left')).toEqual({ kind: 'unseen', reason: 'feet' });
  });

  it('a slow phone is told apart from a bad punch', () => {
    const slow = rep.samples.filter((_, i) => i % 3 === 0);
    expect(validatePunch(slow, { asked: 'jab', lead: rep.lead, callAt: CALL_AT })).toEqual({
      kind: 'unseen',
      reason: 'body',
    });
  });
});

describe('verdictKey', () => {
  it('maps every verdict to copy', () => {
    expect(verdictKey({ kind: 'ok' })).toBe('lesson.verdict.ok');
    expect(verdictKey({ kind: 'fix', reason: 'feetCrossed' })).toBe('lesson.verdict.feetCrossed');
    expect(verdictKey({ kind: 'unseen', reason: 'feet' })).toBe('lesson.verdict.unseenFeet');
  });
});
