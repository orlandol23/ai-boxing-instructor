import { PoseLandmark } from '../types';
import type { Landmark, PunchType } from '../types';
import { add, angleAt, dot, length, median, scale, sub, unit, vec } from './vec';
import type { Vec3 } from './vec';

/**
 * Confirms ONE expected punch inside a known time window.
 *
 * The lesson calls the punch, so this never has to guess which of the six it
 * saw: it only answers "was that the one I asked for, and in good form?".
 * It works on MediaPipe world landmarks (metres, hip-centred). Depth is the
 * weak axis there, so every doubtful reading becomes `unseen` instead of
 * praise or a correction.
 */

export type LeadSide = 'left' | 'right';

/** One analysed frame: time in ms plus the 33 world landmarks. */
export interface PoseSample {
  t: number;
  world: Landmark[];
}

export type FixReason =
  | 'none' // no punch came out
  | 'hand' // the other hand punched
  | 'type' // a different punch
  | 'guardDrop' // the other hand left the face
  | 'noReturn' // the punching hand did not come back
  | 'feetCrossed'
  | 'feetNarrow'
  | 'feetSquare'; // lead foot not ahead

export type UnseenReason = 'body' | 'feet' | 'unsure';

export type Verdict =
  | { kind: 'ok' }
  | { kind: 'fix'; reason: FixReason }
  | { kind: 'unseen'; reason: UnseenReason };

const ok: Verdict = { kind: 'ok' };
const fix = (reason: FixReason): Verdict => ({ kind: 'fix', reason });
const unseen = (reason: UnseenReason = 'unsure'): Verdict => ({ kind: 'unseen', reason });

export const GUARD_WINDOW_MS = 1000;
export const PUNCH_WINDOW_MS = 2000;

type Shape = 'straight' | 'hook' | 'uppercut';

const PUNCHES: Record<PunchType, { hand: 'lead' | 'rear'; shape: Shape }> = {
  jab: { hand: 'lead', shape: 'straight' },
  cross: { hand: 'rear', shape: 'straight' },
  lead_hook: { hand: 'lead', shape: 'hook' },
  rear_hook: { hand: 'rear', shape: 'hook' },
  lead_uppercut: { hand: 'lead', shape: 'uppercut' },
  rear_uppercut: { hand: 'rear', shape: 'uppercut' },
};

/**
 * Tuned on a simulated body (see __tests__/simulatedBody.ts), NOT on real
 * footage. Distances are in arm lengths, so a child and an adult share them.
 */
export interface PunchThresholds {
  minFps: number;
  minVisible: number;
  maxJitter: number;
  idle: number;
  active: number;
  extensionWeight: number;
  dominance: number;
  straightExtension: number;
  straightElbow: number;
  uppercutDip: number;
  hookSwing: number;
  bentBias: number;
  straightBias: number;
  hookBias: number;
  margin: number;
  typeFixFactor: number;
  minEvidence: number;
  guardDrop: number;
  guardDropGap: number;
  returned: number;
  returnGap: number;
}

export const PUNCH_THRESHOLDS: PunchThresholds = {
  minFps: 17.8,
  minVisible: 0.846,
  maxJitter: 0.0858,
  idle: 0.06,
  active: 0.171,
  extensionWeight: 0.549,
  dominance: 1.38,
  straightExtension: 0.234,
  straightElbow: 95.9,
  uppercutDip: 0.288,
  hookSwing: 0.144,
  bentBias: -0.15,
  straightBias: 0.56,
  hookBias: 0.546,
  margin: 0.931,
  typeFixFactor: 1.38,
  minEvidence: 0.332,
  guardDrop: 0.244,
  guardDropGap: 0.052,
  returned: 0.31,
  returnGap: 0.142,
};

export interface FeetThresholds {
  /** Sideways gap (arm lengths) under which the feet count as crossed. */
  crossed: number;
  /** Total gap between ankles under which the base is too narrow. */
  narrow: number;
  /** Lead-foot advance under which the stance is square. */
  square: number;
  /** Half-width of the "not sure" band around each limit. */
  band: number;
}

export const FEET_THRESHOLDS: FeetThresholds = {
  crossed: 0,
  narrow: 0.5,
  square: 0.15,
  band: 0.1,
};

const MIN_VISIBILITY = 0.5;

/** MediaPipe world axes (y down, z away) to y up, z towards the camera. */
const toVec = (l: Landmark): Vec3 => vec(l.x, -l.y, -l.z);
const seen = (l: Landmark | undefined): boolean => !!l && l.visibility >= MIN_VISIBILITY;

const ARM = {
  left: {
    shoulder: PoseLandmark.LEFT_SHOULDER,
    elbow: PoseLandmark.LEFT_ELBOW,
    wrist: PoseLandmark.LEFT_WRIST,
    ankle: PoseLandmark.LEFT_ANKLE,
  },
  right: {
    shoulder: PoseLandmark.RIGHT_SHOULDER,
    elbow: PoseLandmark.RIGHT_ELBOW,
    wrist: PoseLandmark.RIGHT_WRIST,
    ankle: PoseLandmark.RIGHT_ANKLE,
  },
} as const;

const other = (side: LeadSide): LeadSide => (side === 'left' ? 'right' : 'left');

function medianPoint(samples: PoseSample[], index: number): Vec3 {
  const points = samples.map((s) => toVec(s.world[index]));
  return vec(
    median(points.map((p) => p.x)),
    median(points.map((p) => p.y)),
    median(points.map((p) => p.z))
  );
}

interface BodyFrame {
  forward: Vec3;
  /** Points to the lead side of the body. */
  leadward: Vec3;
  armLength: number;
}

/** Body axes and scale, read from the guard held just before the call. */
function readBodyFrame(guard: PoseSample[], lead: LeadSide): BodyFrame {
  const at = (side: LeadSide, joint: 'shoulder' | 'elbow' | 'wrist') =>
    medianPoint(guard, ARM[side][joint]);
  const shoulders = scale(add(at('left', 'shoulder'), at('right', 'shoulder')), 0.5);
  const wrists = scale(add(at('left', 'wrist'), at('right', 'wrist')), 0.5);
  const reach = sub(wrists, shoulders);
  const forward = unit(vec(reach.x, 0, reach.z));
  // y-up cross product: the subject's left when facing `forward`.
  const left = vec(forward.z, 0, -forward.x);

  const armOf = (side: LeadSide) =>
    median(
      guard.map(({ world }) => {
        const [s, e, w] = [ARM[side].shoulder, ARM[side].elbow, ARM[side].wrist].map((i) =>
          toVec(world[i])
        );
        return length(sub(e, s)) + length(sub(w, e));
      })
    );

  return {
    forward,
    leadward: lead === 'left' ? left : scale(left, -1),
    armLength: (armOf('left') + armOf('right')) / 2 || 1,
  };
}

interface HandPoint {
  t: number;
  travel: number;
  extension: number;
  elbow: number;
  outward: number;
  rise: number;
}

interface HandReading {
  visible: number;
  jitter: number;
  gain: number;
  extensionGain: number;
  elbow: number;
  dip: number;
  swing: number;
  /** Share of the travel still left half a second after the punch landed. */
  leftOut: number | null;
  hitAt: number;
  path: HandPoint[];
}

function readHand(
  guard: PoseSample[],
  window: PoseSample[],
  side: LeadSide,
  outwardAxis: Vec3,
  armLength: number,
  callAt: number
): HandReading | null {
  const { shoulder, elbow, wrist } = ARM[side];
  const home = medianPoint(guard, wrist);
  const usable = window.filter((s) => seen(s.world[wrist]) && seen(s.world[elbow]));
  if (usable.length < 6) return null;

  const raw = usable.map(({ t, world }): HandPoint => {
    const [s, e, w] = [toVec(world[shoulder]), toVec(world[elbow]), toVec(world[wrist])];
    const moved = sub(w, home);
    return {
      t: t - callAt,
      travel: length(moved) / armLength,
      extension: length(sub(w, s)) / armLength,
      elbow: angleAt(s, e, w),
      outward: dot(moved, outwardAxis) / armLength,
      rise: moved.y / armLength,
    };
  });
  const path = smooth(raw);

  const rest = path.filter((p) => p.t < 220);
  const restTravel = median(rest.map((p) => p.travel));
  const restExtension = median(rest.map((p) => p.extension));
  const jitter = Math.sqrt(
    rest.reduce((sum, p) => sum + (p.travel - restTravel) ** 2, 0) / Math.max(1, rest.length)
  );

  const peak = path.reduce((best, p) => (p.travel > best.travel ? p : best));
  const gain = peak.travel - restTravel;
  // First arrival, not the maximum: a hand left out there keeps wobbling and
  // its maximum may come a second late, right before it finally returns.
  const hit = path.find((p) => p.travel - restTravel >= gain * 0.85) ?? peak;
  const near = path.filter((p) => Math.abs(p.t - hit.t) < 120);
  const before = path.filter((p) => p.t <= hit.t + 60 && p.t > hit.t - 500);
  const after = path.filter((p) => p.t > hit.t + 500 && p.t < hit.t + 950);

  return {
    visible: usable.length / window.length,
    jitter,
    gain,
    extensionGain: Math.max(...path.map((p) => p.extension)) - restExtension,
    elbow: Math.max(...near.map((p) => p.elbow)),
    dip: -Math.min(0, ...before.map((p) => p.rise)),
    swing: Math.max(0, ...before.map((p) => p.outward)),
    leftOut:
      after.length > 2 ? (median(after.map((p) => p.travel)) - restTravel) / (gain || 1) : null,
    hitAt: hit.t,
    path,
  };
}

function smooth(path: HandPoint[]): HandPoint[] {
  return path.map((p, i) => {
    const around = path.slice(Math.max(0, i - 1), i + 2);
    const mean = (key: keyof HandPoint) =>
      around.reduce((sum, q) => sum + q[key], 0) / around.length;
    return {
      t: p.t,
      travel: mean('travel'),
      extension: mean('extension'),
      elbow: mean('elbow'),
      outward: mean('outward'),
      rise: mean('rise'),
    };
  });
}

/** How strongly the movement looks like each punch shape, best first. */
function rankShapes(hand: HandReading, th: PunchThresholds): [Shape, number][] {
  const straightness =
    ((hand.extensionGain - th.straightExtension) / 0.12 + (hand.elbow - th.straightElbow) / 22) / 2;
  const dip = (hand.dip - th.uppercutDip) / 0.09;
  const swing = (hand.swing - th.hookSwing) / 0.09;
  const evidence: [Shape, number][] = [
    ['straight', Math.min(straightness, -swing + th.straightBias)],
    ['uppercut', Math.min(-straightness + th.bentBias, dip)],
    ['hook', Math.min(-straightness + th.bentBias, -dip, swing + th.hookBias)],
  ];
  return evidence.sort((a, b) => b[1] - a[1]);
}

export interface PunchRequest {
  asked: PunchType;
  lead: LeadSide;
  /** When the lesson called the punch, on the same clock as the samples. */
  callAt: number;
}

export function validatePunch(
  samples: PoseSample[],
  { asked, lead, callAt }: PunchRequest,
  th: PunchThresholds = PUNCH_THRESHOLDS
): Verdict {
  const complete = samples.filter((s) => s.world.length >= 33);
  const guard = complete.filter((s) => s.t >= callAt - GUARD_WINDOW_MS && s.t < callAt);
  const window = complete.filter((s) => s.t >= callAt && s.t < callAt + PUNCH_WINDOW_MS);
  if (guard.length < 6 || window.length / (PUNCH_WINDOW_MS / 1000) < th.minFps) {
    return unseen('body');
  }

  const body = readBodyFrame(guard, lead);
  const read = (side: LeadSide) =>
    readHand(
      guard,
      window,
      side,
      side === lead ? body.leadward : scale(body.leadward, -1),
      body.armLength,
      callAt
    );
  const leadHand = read(lead);
  const rearHand = read(other(lead));
  if (!leadHand || !rearHand) return unseen('body');

  const { hand, shape } = PUNCHES[asked];
  const punching = hand === 'lead' ? leadHand : rearHand;
  const guarding = hand === 'lead' ? rearHand : leadHand;
  if (Math.min(punching.visible, guarding.visible) < th.minVisible) return unseen('body');
  if (Math.max(punching.jitter, guarding.jitter) > th.maxJitter) return unseen();

  const effort = (h: HandReading) => Math.max(h.gain, h.extensionGain * th.extensionWeight);
  const punched = effort(punching);
  const guarded = effort(guarding);
  if (Math.max(punched, guarded) < th.idle) return fix('none');
  if (Math.max(punched, guarded) < th.active) return unseen();

  const drop = median(
    guarding.path.filter((p) => Math.abs(p.t - punching.hitAt) < 200).map((p) => -p.rise)
  );
  const dropped = drop > th.guardDrop + th.guardDropGap && punched > th.active;
  if (!dropped) {
    if (guarded > punched * th.dominance) return fix('hand');
    if (punched < guarded * th.dominance) return unseen();
  }

  const [best, second] = rankShapes(punching, th);
  const clearance = best[1] - second[1];
  if (clearance < th.margin) return unseen();
  if (best[0] !== shape) return clearance < th.margin * th.typeFixFactor ? unseen() : fix('type');
  if (best[1] < th.minEvidence) return unseen();

  if (dropped) return fix('guardDrop');
  if (drop > th.guardDrop) return unseen();
  if (punching.leftOut === null) return unseen();
  if (punching.leftOut > th.returned + th.returnGap) return fix('noReturn');
  if (punching.leftOut > th.returned) return unseen();
  return ok;
}

/** Ankle-to-ankle offsets, in arm lengths, in the body's own axes. */
export interface FeetReading {
  /** Positive when the lead foot is on its own side. */
  sideGap: number;
  /** Positive when the lead foot is ahead. */
  advance: number;
  distance: number;
}

/**
 * Reads the base over a still moment (at least half a second of samples).
 * Returns null when either foot is out of the picture.
 */
export function readFeet(samples: PoseSample[], lead: LeadSide): FeetReading | null {
  const complete = samples.filter((s) => s.world.length >= 33);
  const feet = [
    PoseLandmark.LEFT_ANKLE,
    PoseLandmark.RIGHT_ANKLE,
    PoseLandmark.LEFT_FOOT_INDEX,
    PoseLandmark.RIGHT_FOOT_INDEX,
  ];
  const usable = complete.filter((s) => feet.every((i) => seen(s.world[i])));
  if (usable.length < 6 || usable.length < complete.length * 0.8) return null;

  const body = readBodyFrame(usable, lead);
  const gap = sub(
    medianPoint(usable, ARM[lead].ankle),
    medianPoint(usable, ARM[other(lead)].ankle)
  );
  const sideGap = dot(gap, body.leadward) / body.armLength;
  const advance = dot(gap, body.forward) / body.armLength;
  return { sideGap, advance, distance: Math.hypot(sideGap, advance) };
}

export function validateFeet(
  samples: PoseSample[],
  lead: LeadSide,
  th: FeetThresholds = FEET_THRESHOLDS
): Verdict {
  const feet = readFeet(samples, lead);
  if (!feet) return unseen('feet');
  const below = (value: number, limit: number) => value < limit - th.band;
  const near = (value: number, limit: number) => value < limit + th.band;

  if (below(feet.distance, th.narrow)) return fix('feetNarrow');
  if (below(feet.sideGap, th.crossed)) return fix('feetCrossed');
  if (below(feet.advance, th.square)) return fix('feetSquare');
  if (
    near(feet.distance, th.narrow) ||
    near(feet.sideGap, th.crossed) ||
    near(feet.advance, th.square)
  ) {
    return unseen();
  }
  return ok;
}
