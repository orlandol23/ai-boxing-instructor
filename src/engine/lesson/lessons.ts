import { MOVEMENTS } from './movements';
import type { MovementId } from './movements';

/**
 * Lessons are data: a list of blocks. A new lesson needs no new code.
 *
 * `buildTimeline` flattens one into timed segments with cues, which a clock
 * plays back. No React, no audio, no text: cues carry i18n keys.
 */

/** What the camera checks after a call. */
export type Check = 'jab' | 'feet';

export type LessonBlock =
  /** Something to do together, against the clock. */
  | { kind: 'activity'; nameKey: string; seconds: number }
  /** The figure shows a movement: feet first, then hands. */
  | { kind: 'demo'; movement: MovementId }
  /** Repetitions, one per call, alone and facing the camera. */
  | { kind: 'practice'; nameKey: string; movement: MovementId; calls: string[]; check?: Check }
  /** Rounds with bell, calls and rest. */
  | { kind: 'rounds'; nameKey: string; movement: MovementId; rounds: string[][]; work: number; rest: number; callEvery: number };

export interface Lesson {
  id: string;
  blocks: LessonBlock[];
}

export type Cue =
  | { at: number; kind: 'say'; key: string }
  | { at: number; kind: 'call'; key: string; check?: Check }
  | { at: number; kind: 'bell'; strikes: 1 | 3 };

export interface Segment {
  kind: 'activity' | 'demo' | 'practice' | 'work' | 'rest';
  titleKey: string;
  movement?: MovementId;
  check?: Check;
  durationMs: number;
  cues: Cue[];
}

const say = (at: number, key: string): Cue => ({ at, kind: 'say', key });
const block = (name: string) => `lesson.block.${name}`;
const repeat = (key: string, times: number): string[] => Array.from({ length: times }, () => key);

const FEET_AT = 2000;
const HANDS_AT = 11000;
const DEMO_MS = 22000;
const PRACTICE_INTRO_MS = 9000;
/** Leaves a second of guard before the next call, which the camera needs. */
export const CALL_EVERY_MS = 4500;
const LAST_CALLS_MS = 10000;

function segmentsOf(lessonBlock: LessonBlock): Segment[] {
  switch (lessonBlock.kind) {
    case 'activity':
      return [
        {
          kind: 'activity',
          titleKey: `${lessonBlock.nameKey}.title`,
          durationMs: lessonBlock.seconds * 1000,
          cues: [say(0, `${lessonBlock.nameKey}.say`)],
        },
      ];

    case 'demo': {
      const { titleKey, feet, handsKey } = MOVEMENTS[lessonBlock.movement];
      return [
        {
          kind: 'demo',
          titleKey,
          movement: lessonBlock.movement,
          durationMs: DEMO_MS,
          cues: [say(0, titleKey), say(FEET_AT, feet.voiceKey), say(HANDS_AT, handsKey)],
        },
      ];
    }

    case 'practice': {
      const { nameKey, movement, calls, check } = lessonBlock;
      return [
        {
          kind: 'practice',
          titleKey: `${nameKey}.title`,
          movement,
          check,
          durationMs: PRACTICE_INTRO_MS + calls.length * CALL_EVERY_MS,
          cues: [
            say(0, `${nameKey}.say`),
            ...calls.map((key, i): Cue => ({
              at: PRACTICE_INTRO_MS + i * CALL_EVERY_MS,
              kind: 'call',
              key,
              check,
            })),
          ],
        },
      ];
    }

    case 'rounds':
      return lessonBlock.rounds.flatMap((calls, round) => {
        const work = workSegment(lessonBlock, calls, round);
        const last = round === lessonBlock.rounds.length - 1;
        return last ? [work] : [work, restSegment(lessonBlock.rest)];
      });
  }
}

function workSegment(
  rounds: Extract<LessonBlock, { kind: 'rounds' }>,
  calls: string[],
  round: number
): Segment {
  const durationMs = rounds.work * 1000;
  const every = rounds.callEvery * 1000;
  const firstCall = round === 0 ? 7000 : 3000;
  const halfway = durationMs / 2;
  const soon = durationMs - LAST_CALLS_MS;
  // The feet reminder and the ten-second warning take the place of a call.
  const free = (at: number) =>
    Math.abs(at - halfway) > every / 2 && Math.abs(at - soon) > every / 2 && at < durationMs - 2000;
  const callTimes: number[] = [];
  for (let at = firstCall; at < durationMs; at += every) if (free(at)) callTimes.push(at);

  return {
    kind: 'work',
    titleKey: `${rounds.nameKey}.title`,
    movement: rounds.movement,
    durationMs,
    cues: [
      { at: 0, kind: 'bell', strikes: 1 },
      ...(round === 0 ? [say(800, `${rounds.nameKey}.say`)] : []),
      ...callTimes.map((at, i): Cue => ({ at, kind: 'call', key: calls[i % calls.length] })),
      say(halfway, 'lesson.remind.feet'),
      say(soon, 'lesson.remind.soon'),
      { at: durationMs - 50, kind: 'bell', strikes: 3 } satisfies Cue,
    ].sort((a, b) => a.at - b.at) as Cue[],
  };
}

const restSegment = (seconds: number): Segment => ({
  kind: 'rest',
  titleKey: `${block('rest')}.title`,
  durationMs: seconds * 1000,
  cues: [say(1500, `${block('rest')}.say`), say(seconds * 1000 - LAST_CALLS_MS, 'lesson.remind.soon')],
});

export const buildTimeline = (lesson: Lesson): Segment[] => lesson.blocks.flatMap(segmentsOf);

export const timelineMinutes = (segments: Segment[]): number =>
  Math.round(segments.reduce((sum, s) => sum + s.durationMs, 0) / 60000);

const forwardAndBack = ['lesson.call.forward', 'lesson.call.backward'];
const sideToSide = ['lesson.call.left', 'lesson.call.right'];

/** Teaching blocks shared by both profiles: look, then do. */
const footworkAndJab: LessonBlock[] = [
  { kind: 'demo', movement: 'guard' },
  { kind: 'practice', nameKey: block('freeze'), movement: 'guard', calls: repeat('lesson.call.freeze', 5), check: 'feet' },
  { kind: 'demo', movement: 'stepForward' },
  { kind: 'practice', nameKey: block('walk'), movement: 'stepForward', calls: Array(5).fill(forwardAndBack).flat() },
  { kind: 'demo', movement: 'stepSide' },
  { kind: 'practice', nameKey: block('walkSide'), movement: 'stepSide', calls: Array(5).fill(sideToSide).flat() },
  { kind: 'demo', movement: 'jab' },
  { kind: 'practice', nameKey: block('jab'), movement: 'jab', calls: repeat('lesson.call.jab', 10), check: 'jab' },
  { kind: 'demo', movement: 'jabStep' },
  { kind: 'practice', nameKey: block('jabStep'), movement: 'jabStep', calls: repeat('lesson.call.jabStep', 8) },
];

/** Child: play, technique, light pads with one-minute rounds, play. */
export const DAY_ONE_KIDS: Lesson = {
  id: 'day-1-kids',
  blocks: [
    { kind: 'activity', nameKey: block('tag'), seconds: 150 },
    { kind: 'activity', nameKey: block('copy'), seconds: 150 },
    { kind: 'activity', nameKey: block('balance'), seconds: 150 },
    { kind: 'activity', nameKey: block('landing'), seconds: 150 },
    ...footworkAndJab,
    {
      kind: 'rounds',
      nameKey: block('pads'),
      movement: 'jab',
      rounds: Array(4).fill(['lesson.call.jab']),
      work: 60,
      rest: 60,
      callEvery: 5,
    },
    { kind: 'activity', nameKey: block('game'), seconds: 180 },
    { kind: 'activity', nameKey: block('calm'), seconds: 120 },
  ],
};

/** Adult: the same foundations, then six shadow rounds on Cus D'Amato's numbers. */
export const DAY_ONE_ADULT: Lesson = {
  id: 'day-1-adult',
  blocks: [
    ...footworkAndJab,
    { kind: 'demo', movement: 'cross' },
    { kind: 'demo', movement: 'slip' },
    {
      kind: 'rounds',
      nameKey: block('shadow'),
      movement: 'jab',
      rounds: [
        ['lesson.call.seven'],
        ['lesson.call.seven'],
        ['lesson.call.seven', 'lesson.call.sevenTwo'],
        ['lesson.call.sevenTwo'],
        ['lesson.call.sevenTwo', 'lesson.call.sevenTwoSlip'],
        ['lesson.call.sevenTwoSlip'],
      ],
      work: 120,
      rest: 60,
      callEvery: 6,
    },
    { kind: 'activity', nameKey: block('calm'), seconds: 120 },
  ],
};

/** Cues that became due between two readings of the segment clock. */
export const cuesBetween = (segment: Segment, from: number, to: number): Cue[] =>
  segment.cues.filter((cue) => cue.at > from && cue.at <= to);
