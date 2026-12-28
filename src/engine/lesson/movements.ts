import type { PunchType } from '../types';
import { GUARD_POSE, LEAD_FOOT, REAR_FOOT, drawFloor, poseBetween } from './demoFigure';
import type { FootSpot, PoseParams, ViewArea } from './demoFigure';
import type { LeadSide } from './moveValidator';

/**
 * Everything the lessons can teach.
 *
 * Footwork is not optional here: each movement states where the feet start,
 * what each one does (or that it stays put) and where they end, and the
 * lesson always says the feet before the hands. `movements.test.ts` fails if
 * any of it is missing.
 */

export type MovementId =
  | 'guard'
  | 'stepForward'
  | 'stepSide'
  | 'jab'
  | 'jabStep'
  | 'cross'
  | 'slip';

export interface FeetCue {
  /** Stance to start from. */
  startKey: string;
  /** What the lead and rear foot do. "It stays" is an answer too. */
  leadKey: string;
  rearKey: string;
  /** Stance to be back in at the end. */
  endKey: string;
  /** The one sentence spoken before the hands are mentioned. */
  voiceKey: string;
}

/** Every movement is taught in the same four steps. */
export const STEP_COUNT = 4;

export interface DemoStep {
  /** One word for the step button. */
  labelKey: string;
  /** The caption shown and spoken for this step. */
  captionKey: string;
}

export interface DemoFrame {
  /** Index of the step this frame belongs to. */
  step: number;
  pose: PoseParams;
  /** Time to reach this pose from the previous one. */
  moveMs: number;
  holdMs: number;
}

export interface Movement {
  id: MovementId;
  titleKey: string;
  feet: FeetCue;
  handsKey: string;
  steps: DemoStep[];
  frames: DemoFrame[];
  /** Short word the coach shouts, and the punch the camera expects. */
  callKey?: string;
  punch?: PunchType;
}

const STEP = 0.18;
const shift = ([side, ahead]: FootSpot, dx: number, dz: number): FootSpot => [side + dx, ahead + dz];
const pose = (changes: Partial<PoseParams>): PoseParams => ({ ...GUARD_POSE, ...changes });

type FrameSpec = [step: number, pose: PoseParams, moveMs: number, holdMs: number];

function movement(
  id: MovementId,
  steps: [string, string, string, string],
  frames: FrameSpec[],
  extra: Pick<Movement, 'punch' | 'callKey'> = {}
): Movement {
  const base = `lesson.move.${id}`;
  return {
    id,
    titleKey: `${base}.title`,
    handsKey: `${base}.hands`,
    feet: {
      startKey: `${base}.feet.start`,
      leadKey: `${base}.feet.lead`,
      rearKey: `${base}.feet.rear`,
      endKey: `${base}.feet.end`,
      voiceKey: `${base}.feet.voice`,
    },
    steps: steps.map((step) => ({
      labelKey: `lesson.step.${step}`,
      captionKey: `${base}.steps.${step}`,
    })),
    frames: frames.map(([step, target, moveMs, holdMs]) => ({ step, pose: target, moveMs, holdMs })),
    ...extra,
  };
}

/** The foot nearest to where you are going moves first; the other follows. */
const forwardStep = {
  leadGoes: pose({ leadFoot: shift(LEAD_FOOT, 0, STEP), body: [0, STEP / 2], weight: 0.55 }),
  rearFollows: pose({
    leadFoot: shift(LEAD_FOOT, 0, STEP),
    rearFoot: shift(REAR_FOOT, 0, STEP),
    body: [0, STEP],
  }),
  rearReturns: pose({ leadFoot: shift(LEAD_FOOT, 0, STEP), body: [0, STEP / 2], weight: 0.45 }),
};

const sideStep = {
  leadGoes: pose({ leadFoot: shift(LEAD_FOOT, -STEP, 0), body: [-STEP / 2, 0], weight: 0.55 }),
  rearFollows: pose({
    leadFoot: shift(LEAD_FOOT, -STEP, 0),
    rearFoot: shift(REAR_FOOT, -STEP, 0),
    body: [-STEP, 0],
  }),
  rearReturns: pose({ leadFoot: shift(LEAD_FOOT, -STEP, 0), body: [-STEP / 2, 0], weight: 0.45 }),
};

const PUNCH_STEPS: [string, string, string, string] = ['guard', 'reach', 'touch', 'back'];
const WALK_STEPS: [string, string, string, string] = ['base', 'leave', 'follow', 'back'];

export const MOVEMENTS: Record<MovementId, Movement> = {
  guard: movement(
    'guard',
    ['feet', 'knees', 'hands', 'chin'],
    [0, 1, 2, 3].map((step): FrameSpec => [step, GUARD_POSE, 100, 1700])
  ),
  stepForward: movement('stepForward', WALK_STEPS, [
    [0, GUARD_POSE, 400, 900],
    [1, forwardStep.leadGoes, 500, 500],
    [2, forwardStep.rearFollows, 500, 900],
    [3, forwardStep.rearReturns, 500, 400],
    [3, GUARD_POSE, 500, 700],
  ]),
  stepSide: movement('stepSide', WALK_STEPS, [
    [0, GUARD_POSE, 400, 900],
    [1, sideStep.leadGoes, 500, 500],
    [2, sideStep.rearFollows, 500, 900],
    [3, sideStep.rearReturns, 500, 400],
    [3, GUARD_POSE, 500, 700],
  ]),
  jab: movement(
    'jab',
    PUNCH_STEPS,
    [
      [0, GUARD_POSE, 300, 1200],
      [1, pose({ leadHand: 0.92 }), 800, 0],
      [2, pose({ leadHand: 1 }), 150, 1150],
      [3, GUARD_POSE, 800, 100],
    ],
    { punch: 'jab', callKey: 'lesson.call.jab' }
  ),
  jabStep: movement(
    'jabStep',
    PUNCH_STEPS,
    [
      [0, GUARD_POSE, 300, 1200],
      [1, { ...forwardStep.leadGoes, leadHand: 0.92 }, 800, 0],
      [2, { ...forwardStep.leadGoes, leadHand: 1 }, 150, 1000],
      [3, forwardStep.rearFollows, 700, 900],
      [3, forwardStep.rearReturns, 500, 400],
      [3, GUARD_POSE, 500, 500],
    ],
    { callKey: 'lesson.call.jabStep' }
  ),
  cross: movement(
    'cross',
    PUNCH_STEPS,
    [
      [0, GUARD_POSE, 300, 1200],
      [1, pose({ rearHand: 0.92, rearPivot: 0.92, weight: 0.62 }), 800, 0],
      [2, pose({ rearHand: 1, rearPivot: 1, weight: 0.65 }), 150, 1150],
      [3, GUARD_POSE, 800, 100],
    ],
    { punch: 'cross', callKey: 'lesson.call.cross' }
  ),
  slip: movement(
    'slip',
    ['base', 'rearSide', 'leadSide', 'back'],
    [
      [0, GUARD_POSE, 300, 1000],
      [1, pose({ slip: 0.16, weight: 0.38, feetTurn: 12 }), 600, 800],
      [2, pose({ slip: -0.16, weight: 0.62, feetTurn: -18 }), 900, 800],
      [3, GUARD_POSE, 600, 500],
    ],
    { callKey: 'lesson.call.slip' }
  ),
};

/** The jab with its most common mistake, to show side by side. */
export const JAB_MISTAKE_POSE: PoseParams = pose({ leadHand: 1, guardDrop: 1 });

export function demoDuration(movement_: Movement): number {
  return movement_.frames.reduce((sum, f) => sum + f.moveMs + f.holdMs, 0);
}

export interface DemoMoment {
  step: number;
  from: PoseParams;
  to: PoseParams;
  progress: number;
}

/** Which step a looping demonstration is on, `elapsed` ms after it began. */
export function demoMoment(movement_: Movement, elapsed: number): DemoMoment {
  const { frames } = movement_;
  let left = elapsed % demoDuration(movement_);
  for (let index = 0; index < frames.length; index++) {
    const { step, moveMs, holdMs, pose: to } = frames[index];
    if (left < moveMs + holdMs) {
      const from = frames[(index + frames.length - 1) % frames.length].pose;
      return { step, from, to, progress: Math.min(1, left / moveMs) };
    }
    left -= moveMs + holdMs;
  }
  const last = frames[frames.length - 1];
  return { step: last.step, from: last.pose, to: last.pose, progress: 1 };
}

/** The still picture of one step, for the step buttons and reduced motion. */
export function stepMoment(movement_: Movement, step: number): DemoMoment {
  const index = movement_.frames.findIndex((f) => f.step === step);
  const frame = movement_.frames[index];
  const from = movement_.frames[(index + movement_.frames.length - 1) % movement_.frames.length];
  return { step, from: from.pose, to: frame.pose, progress: 1 };
}

const FLOOR_MARGIN = 8;

/**
 * The part of the floor view that a movement uses, so that its feet fill the
 * picture: standing punches are drawn larger than steps.
 */
export function floorArea(movement: Movement, lead: LeadSide): ViewArea {
  const { frames } = movement;
  const ovals = frames.flatMap(({ pose }, i) => {
    const from = frames[Math.max(0, i - 1)].pose;
    return drawFloor(poseBetween(from, pose, 1, lead), { from, to: pose }).filter((shape) => shape.kind === 'oval');
  });
  // The larger radius on both axes covers any rotation of the oval.
  const reach = ovals.map(({ cx, cy, rx, ry }) => ({ cx, cy, r: Math.max(rx, ry) + FLOOR_MARGIN }));
  const x = Math.min(...reach.map(({ cx, r }) => cx - r));
  const y = Math.min(...reach.map(({ cy, r }) => cy - r));
  return {
    x,
    y,
    width: Math.max(...reach.map(({ cx, r }) => cx + r)) - x,
    height: Math.max(...reach.map(({ cy, r }) => cy + r)) - y,
  };
}
