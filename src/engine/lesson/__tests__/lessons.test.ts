import { describe, expect, it } from 'vitest';
import en from '../../../i18n/locales/en';
import { DAY_ONE_ADULT, DAY_ONE_KIDS, buildTimeline, cuesBetween, timelineMinutes } from '../lessons';
import { GUARD_WINDOW_MS } from '../moveValidator';
import { MOVEMENTS } from '../movements';
import { VERDICT_DELAY_MS } from '../repCheck';

const lessons = [DAY_ONE_KIDS, DAY_ONE_ADULT].map((lesson) => [lesson.id, buildTimeline(lesson)] as const);

const text = (key: string): unknown =>
  key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], en);

describe.each(lessons)('%s', (_, timeline) => {
  it('has copy for every title and cue', () => {
    for (const { titleKey, cues } of timeline) {
      expect(text(titleKey), titleKey).toBeTypeOf('string');
      for (const cue of cues) if (cue.kind !== 'bell') expect(text(cue.key), cue.key).toBeTypeOf('string');
    }
  });

  it('keeps every cue inside its segment, in order', () => {
    for (const { cues, durationMs } of timeline) {
      const times = cues.map((cue) => cue.at);
      expect(times).toEqual([...times].sort((a, b) => a - b));
      expect(Math.min(...times)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...times)).toBeLessThan(durationMs);
    }
  });

  it('explains the feet before the hands in every demonstration', () => {
    const demos = timeline.filter((s) => s.kind === 'demo');
    expect(demos.length).toBeGreaterThan(0);
    for (const { movement, cues } of demos) {
      const spoken = cues.map((cue) => cue.kind === 'say' && cue.key);
      const { feet, handsKey } = MOVEMENTS[movement!];
      expect(spoken.indexOf(feet.voiceKey)).toBeGreaterThan(-1);
      expect(spoken.indexOf(feet.voiceKey)).toBeLessThan(spoken.indexOf(handsKey));
    }
  });

  it('shows a movement before asking for it', () => {
    timeline.forEach(({ kind, movement }, i) => {
      if (kind !== 'practice') return;
      expect(timeline.slice(0, i).some((s) => s.kind === 'demo' && s.movement === movement)).toBe(true);
    });
  });

  it('gives the camera a full verdict and a still guard between calls', () => {
    for (const { check, cues } of timeline) {
      if (!check) continue;
      const calls = cues.filter((cue) => cue.kind === 'call').map((cue) => cue.at);
      for (let i = 1; i < calls.length; i++) {
        expect(calls[i] - calls[i - 1]).toBeGreaterThanOrEqual(VERDICT_DELAY_MS + GUARD_WINDOW_MS);
      }
    }
  });

  it('opens and closes every round with the bell and reminds of the feet', () => {
    for (const { cues } of timeline.filter((s) => s.kind === 'work')) {
      expect(cues[0]).toMatchObject({ kind: 'bell', strikes: 1 });
      expect(cues.at(-1)).toMatchObject({ kind: 'bell', strikes: 3 });
      expect(cues).toContainEqual(expect.objectContaining({ key: 'lesson.remind.feet' }));
    }
  });
});

describe('lesson load', () => {
  it('warms a child up for ten minutes and rests as long as it works', () => {
    const timeline = buildTimeline(DAY_ONE_KIDS);
    const warmUp = timeline.slice(0, timeline.findIndex((s) => s.kind === 'demo'));
    expect(timelineMinutes(warmUp)).toBe(10);
    const [work, rest] = (['work', 'rest'] as const).map((kind) => timeline.find((s) => s.kind === kind)!);
    expect(work.durationMs).toBe(60_000);
    expect(rest.durationMs).toBe(work.durationMs);
    expect(timelineMinutes(timeline)).toBeLessThanOrEqual(35);
  });

  it('there is no rest after the last round', () => {
    const kinds = buildTimeline(DAY_ONE_ADULT).map((s) => s.kind);
    expect(kinds.filter((k) => k === 'work')).toHaveLength(6);
    expect(kinds.filter((k) => k === 'rest')).toHaveLength(5);
  });
});

describe('cuesBetween', () => {
  it('hands each cue out exactly once, the one at zero included', () => {
    const [segment] = buildTimeline(DAY_ONE_KIDS).filter((s) => s.kind === 'work');
    const played = [];
    for (let at = -1; at < segment.durationMs; at += 37) played.push(...cuesBetween(segment, at, at + 37));
    expect(played).toEqual(segment.cues);
  });
});
