// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { CALL_AT, seeded, simulateRep } from '../../engine/lesson/__tests__/simulatedBody';
import type { SimulatedRep } from '../../engine/lesson/__tests__/simulatedBody';
import { VERDICT_DELAY_MS } from '../../engine/lesson/repCheck';
import { useRepCheck } from '../useRepCheck';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

/** Feeds frames as the camera would: some before the call, the rest after. */
function playRep(rep: SimulatedRep, cancelled = false) {
  const { samples, lead } = simulateRep(seeded(7), { thrown: 'jab', quality: 'good', ...rep });
  const onVerdict = vi.fn();
  const { result } = renderHook(() => useRepCheck(lead, onVerdict));
  act(() => {
    samples.filter((s) => s.t < CALL_AT).forEach((s) => result.current.addSample(s.t, s.world));
    result.current.expect('jab', CALL_AT);
    samples
      .filter((s) => s.t >= CALL_AT && s.t < CALL_AT + VERDICT_DELAY_MS)
      .forEach((s) => result.current.addSample(s.t, s.world));
    if (cancelled) result.current.cancel();
    vi.advanceTimersByTime(VERDICT_DELAY_MS);
  });
  return onVerdict;
}

it('confirms a good jab two seconds after the call', () => {
  expect(playRep({})).toHaveBeenCalledExactlyOnceWith({ kind: 'ok' }, expect.any(Array));
});

it('puts the feet before the hands', () => {
  const onVerdict = playRep({ feet: 'crossed', fault: 'guardDrop' });
  expect(onVerdict.mock.calls[0][0]).toEqual({ kind: 'fix', reason: 'feetCrossed' });
});

it('says nothing about a rep that was cancelled', () => {
  expect(playRep({}, true)).not.toHaveBeenCalled();
});
