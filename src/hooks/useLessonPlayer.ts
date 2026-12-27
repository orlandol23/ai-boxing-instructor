import { useCallback, useEffect, useRef, useState } from 'react';
import { cuesBetween } from '../engine/lesson/lessons';
import type { Cue, Segment } from '../engine/lesson/lessons';

const TICK_MS = 50;
/** A longer gap means the tab slept: resume where it was, do not catch up. */
const MAX_STEP_MS = 500;
/** Before zero, so that cues scheduled at 0 are still ahead. */
const BEFORE_START = -1;

interface Clock {
  index: number;
  elapsed: number;
}

export interface LessonPlayer extends Clock {
  playing: boolean;
  finished: boolean;
  play: () => void;
  pause: () => void;
  goTo: (index: number) => void;
}

/** Plays a timeline from the first render, handing out each cue once. */
export function useLessonPlayer(
  segments: Segment[],
  onCue: (cue: Cue, now: number) => void
): LessonPlayer {
  const [clock, setClock] = useState<Clock>({ index: 0, elapsed: BEFORE_START });
  const [playing, setPlaying] = useState(true);
  const clockRef = useRef(clock);
  const onCueRef = useRef(onCue);
  useEffect(() => {
    onCueRef.current = onCue;
  }, [onCue]);

  const move = useCallback((next: Clock) => {
    clockRef.current = next;
    setClock(next);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const step = Math.min(MAX_STEP_MS, now - last);
      last = now;
      const { index, elapsed } = clockRef.current;
      const segment = segments[index];
      if (!segment) return;
      const next = elapsed + step;
      cuesBetween(segment, elapsed, next).forEach((cue) => onCueRef.current(cue, now));
      const over = next >= segment.durationMs;
      move(over ? { index: index + 1, elapsed: BEFORE_START } : { index, elapsed: next });
      if (over && index + 1 >= segments.length) setPlaying(false);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [playing, segments, move]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const goTo = useCallback(
    (index: number) => {
      const target = Math.max(0, Math.min(segments.length, index));
      move({ index: target, elapsed: BEFORE_START });
      if (target >= segments.length) setPlaying(false);
    },
    [segments, move]
  );

  return { ...clock, playing, finished: clock.index >= segments.length, play, pause, goTo };
}
