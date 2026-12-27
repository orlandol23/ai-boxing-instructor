import { useCallback, useEffect, useMemo, useRef } from 'react';
import { GUARD_WINDOW_MS } from '../engine/lesson/moveValidator';
import type { LeadSide, PoseSample, Verdict } from '../engine/lesson/moveValidator';
import { VERDICT_DELAY_MS, checkRep } from '../engine/lesson/repCheck';
import type { Check } from '../engine/lesson/lessons';
import type { Landmark } from '../engine/types';

const KEEP_MS = GUARD_WINDOW_MS + VERDICT_DELAY_MS + 1000;

interface RepCheck {
  /** Feed every analysed frame. */
  addSample: (timestamp: number, world: Landmark[]) => void;
  /** A punch was just called: its verdict arrives two seconds later. */
  expect: (check: Check, callAt: number) => void;
  cancel: () => void;
}

/** Keeps the last seconds of body points and judges each called rep. */
export function useRepCheck(
  lead: LeadSide,
  onVerdict: (verdict: Verdict, samples: PoseSample[]) => void
): RepCheck {
  const samplesRef = useRef<PoseSample[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestRef = useRef({ lead, onVerdict });
  useEffect(() => {
    latestRef.current = { lead, onVerdict };
  }, [lead, onVerdict]);

  const addSample = useCallback((timestamp: number, world: Landmark[]) => {
    const samples = samplesRef.current;
    samples.push({ t: timestamp, world });
    while (samples.length > 0 && samples[0].t < timestamp - KEEP_MS) samples.shift();
  }, []);

  const cancel = useCallback(() => clearTimeout(timerRef.current), []);

  const expect = useCallback((check: Check, callAt: number) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const samples = [...samplesRef.current];
      const { lead: side, onVerdict: report } = latestRef.current;
      report(checkRep(samples, { check, lead: side, callAt }), samples);
    }, VERDICT_DELAY_MS);
  }, []);

  useEffect(() => cancel, [cancel]);
  return useMemo(() => ({ addSample, expect, cancel }), [addSample, expect, cancel]);
}
