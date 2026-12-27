import type { Landmark, PunchType } from '../../types';
import { PoseLandmark } from '../../types';
import { add, length, mix, scale, solveLimb, sub, vec } from '../vec';
import type { Vec3 } from '../vec';
import type { LeadSide, PoseSample } from '../moveValidator';

/**
 * A geometric boxer seen through a noisy phone camera.
 *
 * It exists to measure the validator's error rates, wrong praise included,
 * without footage of anyone. It is a trend detector: only real video can say
 * how often the lesson is right about real people.
 */

export type PunchFault = 'none' | 'guardDrop' | 'noReturn' | 'short' | 'straightHook' | 'sway';
export type FeetFault = 'none' | 'crossed' | 'narrow' | 'square';
export type Quality = 'good' | 'medium' | 'poor';

interface Noise {
  fps: [number, number];
  xy: number;
  z: number;
  blur: number;
  missing: number;
  /** Share of the true depth the model recovers. */
  depth: [number, number];
  filter: number;
}

const NOISE: Record<Quality, Noise> = {
  good: { fps: [24, 30], xy: 0.012, z: 0.035, blur: 0.1, missing: 0.01, depth: [0.8, 1.05], filter: 0.75 },
  medium: { fps: [18, 30], xy: 0.018, z: 0.055, blur: 0.15, missing: 0.03, depth: [0.6, 1], filter: 0.65 },
  poor: { fps: [10, 18], xy: 0.03, z: 0.09, blur: 0.2, missing: 0.08, depth: [0.4, 0.9], filter: 0.5 },
};

export type Random = () => number;

/** mulberry32: same seed, same boxers, so the rates never flake. */
export function seeded(seed: number): Random {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PunchPlan {
  twist: number;
  out: number;
  back: number;
  via: Vec3 | null;
  to: Vec3;
  pole: Vec3;
}

export interface SimulatedRep {
  thrown?: PunchType | null;
  fault?: PunchFault;
  feet?: FeetFault;
  quality?: Quality;
  /** Camera turned up to this many degrees to either side. */
  cameraYaw?: number;
}

export const CALL_AT = 1000;

const UPPER_ARM = 0.29;
const FOREARM = 0.27;

export function simulateRep(random: Random, rep: SimulatedRep): { samples: PoseSample[]; lead: LeadSide } {
  const { thrown = null, fault = 'none', feet = 'none', quality = 'medium', cameraYaw = 10 } = rep;
  const noise = NOISE[quality];
  const between = (a: number, b: number) => a + (b - a) * random();
  const around = (r: number) => between(-r, r);
  const gauss = () =>
    Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random());

  const size = between(1.38, 1.85) / 1.75;
  const southpaw = random() < 0.15;
  const fps = between(...noise.fps);
  const yaw = (around(cameraYaw) * Math.PI) / 180;
  const depth = between(...noise.depth);
  const plan = thrown ? planPunch(thrown, fault, between, around) : null;
  const leadHand = thrown === 'jab' || !!thrown?.startsWith('lead');
  const startsAt = between(0.25, 0.7);
  const guardForward = between(0.22, 0.32);
  const guardHeight = between(0.02, 0.12);
  const swaySize = fault === 'sway' ? between(0.05, 0.12) : between(0, 0.03);
  const swayRate = between(0.4, 1.1);
  const swayPhase = between(0, 6);
  const ankles = placeFeet(feet, between);

  const drift = new Map<number, Vec3>();
  const previous = new Map<number, Vec3>();
  let filtered: Landmark[] | null = null;
  const samples: PoseSample[] = [];

  for (let i = 0; i < Math.floor(4 * fps); i++) {
    const t = i / fps - CALL_AT / 1000;
    const { reach, outgoing } = plan ? punchProgress(t - startsAt, plan, fault) : { reach: 0, outgoing: false };
    const wave = 2 * Math.PI * swayRate * t + swayPhase;
    const sway = vec(swaySize * Math.sin(wave), -Math.abs(swaySize * 0.4 * Math.sin(wave)), 0);
    // The torso opens for the rear hand and closes for the lead hand.
    const torso = -0.45 + (plan ? reach * plan.twist * (leadHand ? -1 : 1) : 0);

    const shoulderLead = add(turn(vec(0.19, 1.42, 0), torso), sway);
    const shoulderRear = add(turn(vec(-0.19, 1.42, 0), torso), sway);
    let wristLead = add(vec(0.09, 1.42 + guardHeight, guardForward + 0.05), sway);
    let wristRear = add(vec(-0.09, 1.42 + guardHeight, guardForward - 0.04), sway);
    let poleLead = vec(0.25, -1, 0.1);
    let poleRear = vec(-0.25, -1, 0.1);

    if (plan) {
      const shoulder = leadHand ? shoulderLead : shoulderRear;
      const outward = leadHand ? 1 : -1;
      const home = leadHand ? wristLead : wristRear;
      const target = (p: Vec3) => add(shoulder, vec(outward * p.x, p.y, p.z));
      const wrist = strikePath(home, plan, target, reach, outgoing, (t - startsAt) / plan.out);
      const pole = mix(
        vec(outward * 0.25, -1, 0.1),
        vec(outward * plan.pole.x, plan.pole.y, plan.pole.z),
        Math.min(1, reach * 1.6 + (outgoing ? 0.2 : 0))
      );
      if (leadHand) [wristLead, poleLead] = [wrist, pole];
      else [wristRear, poleRear] = [wrist, pole];

      const striking = t >= startsAt - 0.05 && t < startsAt + plan.out + plan.back;
      if (fault === 'guardDrop' && striking) {
        const fall = vec(0, -0.25, -0.03);
        if (leadHand) wristRear = add(wristRear, fall);
        else wristLead = add(wristLead, fall);
      }
    }

    const lead = solveLimb(shoulderLead, wristLead, UPPER_ARM, FOREARM, poleLead);
    const rear = solveLimb(shoulderRear, wristRear, UPPER_ARM, FOREARM, poleRear);
    const joints: [number, Vec3][] = [
      [PoseLandmark.NOSE, add(vec(0, 1.56, 0.11), sway)],
      [PoseLandmark.LEFT_SHOULDER, shoulderLead],
      [PoseLandmark.RIGHT_SHOULDER, shoulderRear],
      [PoseLandmark.LEFT_ELBOW, lead.joint],
      [PoseLandmark.RIGHT_ELBOW, rear.joint],
      [PoseLandmark.LEFT_WRIST, lead.tip],
      [PoseLandmark.RIGHT_WRIST, rear.tip],
      [PoseLandmark.LEFT_HIP, turn(vec(0.12, 0.93, 0), -0.315)],
      [PoseLandmark.RIGHT_HIP, turn(vec(-0.12, 0.93, 0), -0.315)],
      [PoseLandmark.LEFT_ANKLE, ankles.lead],
      [PoseLandmark.RIGHT_ANKLE, ankles.rear],
      [PoseLandmark.LEFT_FOOT_INDEX, add(ankles.lead, vec(-0.05, -0.05, 0.16))],
      [PoseLandmark.RIGHT_FOOT_INDEX, add(ankles.rear, vec(-0.1, -0.06, 0.13))],
    ];
    const body = southpaw ? joints.map(mirror) : joints;

    const seen = new Map(body.map(([index, p]) => [index, turn(scale(p, size), -yaw)]));
    const hips = mix(seen.get(PoseLandmark.LEFT_HIP)!, seen.get(PoseLandmark.RIGHT_HIP)!, 0.5);
    const world: Landmark[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0.99 }));

    for (const [index, p] of seen) {
      const before = previous.get(index);
      const speed = before ? length(sub(p, before)) * fps : 0;
      previous.set(index, p);
      const arm = index >= PoseLandmark.LEFT_ELBOW && index <= PoseLandmark.RIGHT_WRIST;
      const gain = (arm ? 1 : 0.6) * (1 + speed * noise.blur);
      const old = drift.get(index) ?? vec(0, 0, 0);
      const step = (value: number, size_: number) => 0.75 * value + Math.sqrt(1 - 0.75 ** 2) * gauss() * size_;
      const error = vec(step(old.x, noise.xy * gain), step(old.y, noise.xy * gain), step(old.z, noise.z * gain));
      drift.set(index, error);
      const local = sub(p, hips);
      const hidden = arm && random() < noise.missing * (1 + speed * 0.3);
      // Back to MediaPipe's axes: y down, z away from the camera.
      world[index] = {
        x: local.x + error.x,
        y: -(local.y + error.y),
        z: -(local.z * depth + error.z),
        visibility: hidden ? 0.3 : 0.95,
      };
    }

    const last: Landmark[] = filtered ?? world;
    filtered = world.map((p, index) => ({
      x: last[index].x + noise.filter * (p.x - last[index].x),
      y: last[index].y + noise.filter * (p.y - last[index].y),
      z: last[index].z + noise.filter * (p.z - last[index].z),
      visibility: p.visibility,
    }));
    samples.push({ t: (i / fps) * 1000, world: filtered });
  }

  return { samples, lead: southpaw ? 'right' : 'left' };
}

function turn(p: Vec3, angle: number): Vec3 {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return vec(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

/** Left and right swap places, which turns the orthodox body into a southpaw. */
function mirror([index, p]: [number, Vec3]): [number, Vec3] {
  const swapped = index === PoseLandmark.NOSE ? index : index % 2 === 1 ? index + 1 : index - 1;
  return [swapped, vec(-p.x, p.y, p.z)];
}

function placeFeet(fault: FeetFault, between: (a: number, b: number) => number) {
  const centred = (side: number, ahead: number) => ({
    lead: vec(side / 2, 0.08, ahead / 2),
    rear: vec(-side / 2, 0.08, -ahead / 2),
  });
  switch (fault) {
    case 'crossed':
      return centred(-between(0.12, 0.25), between(0.25, 0.42));
    case 'narrow':
      return centred(between(0.06, 0.13), between(0.0, 0.12));
    case 'square':
      return centred(between(0.35, 0.5), between(-0.06, 0.04));
    default:
      return centred(between(0.24, 0.38), between(0.32, 0.46));
  }
}

function planPunch(
  punch: PunchType,
  fault: PunchFault,
  between: (a: number, b: number) => number,
  around: (r: number) => number
): PunchPlan {
  if (punch === 'jab' || punch === 'cross') {
    return {
      twist: between(0.25, 0.75),
      out: between(0.14, 0.32),
      back: between(0.18, 0.4),
      via: null,
      to: vec(-0.12 + around(0.05), 0.05 + around(0.05), fault === 'short' ? between(0.3, 0.38) : 0.56 + around(0.02)),
      pole: vec(0.35 + around(0.25), -1, 0),
    };
  }
  if (punch.endsWith('hook')) {
    return {
      twist: between(0.45, 1),
      out: between(0.18, 0.38),
      back: between(0.2, 0.42),
      via: vec(between(0.12, 0.26), around(0.05), between(0.12, 0.24)),
      to:
        fault === 'straightHook'
          ? vec(between(0, 0.1), 0.04 + around(0.05), 0.54)
          : vec(-0.16 + around(0.06), 0.05 + around(0.05), between(0.27, 0.36)),
      pole: vec(1, between(-0.35, 0.25), 0),
    };
  }
  return {
    twist: between(0.25, 0.7),
    out: between(0.18, 0.38),
    back: between(0.2, 0.42),
    via: vec(around(0.05), -between(0.2, 0.34), between(0.14, 0.24)),
    to: vec(-0.12 + around(0.05), 0.09 + around(0.05), between(0.26, 0.36)),
    pole: vec(between(0, 0.25), -1, -0.2),
  };
}

const HELD_OUT = 1.1;
const easeOut = (u: number) =>
  u <= 0 ? 0 : u >= 1 ? 1 : u < 0.85 ? (u / 0.85) ** 1.7 * 0.92 : 0.92 + ((u - 0.85) / 0.15) * 0.08;
const easeBoth = (u: number) => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};

function punchProgress(since: number, plan: PunchPlan, fault: PunchFault) {
  if (since < 0) return { reach: 0, outgoing: false };
  if (since < plan.out) return { reach: easeOut(since / plan.out), outgoing: true };
  const held = fault === 'noReturn' ? HELD_OUT : 0;
  if (since < plan.out + held) return { reach: 1, outgoing: false };
  const back = (since - plan.out - held) / plan.back;
  return { reach: back < 1 ? 1 - easeBoth(back) : 0, outgoing: false };
}

function strikePath(
  home: Vec3,
  plan: PunchPlan,
  target: (p: Vec3) => Vec3,
  reach: number,
  outgoing: boolean,
  progress: number
): Vec3 {
  if (!outgoing || !plan.via) return mix(home, target(plan.to), reach);
  const u = Math.min(1, progress);
  return u < 0.42
    ? mix(home, target(plan.via), easeBoth(u / 0.42))
    : mix(target(plan.via), target(plan.to), easeOut((u - 0.42) / 0.58));
}

