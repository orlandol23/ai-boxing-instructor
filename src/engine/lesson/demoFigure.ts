import { add, angleAt, mix, scale, solveLimb, sub, unit, vec } from './vec';
import type { Vec3 } from './vec';
import type { LeadSide } from './moveValidator';

/**
 * The demonstration figure: a pose in metres plus its drawing, as data.
 *
 * Poses are written for an orthodox boxer (left side leading) and mirrored
 * for southpaws. x points to the boxer's right, y up, z to the opponent.
 * Drawing returns plain shapes so React, tests and static pages share it.
 */

/** Ground position of a foot: sideways and forward, in metres. */
export type FootSpot = readonly [side: number, ahead: number];

export interface PoseParams {
  /** 0 = in guard, 1 = arm extended. */
  leadHand: number;
  rearHand: number;
  leadFoot: FootSpot;
  rearFoot: FootSpot;
  /** Where the hips are over the ground. */
  body: FootSpot;
  /** Share of the weight on the lead foot, 0 to 1. */
  weight: number;
  /** How far the rear foot has turned on its ball, 0 to 1. */
  rearPivot: number;
  /** Small turn of both feet on their balls, in degrees (positive = right). */
  feetTurn: number;
  /** Head taken off the centre line, in metres (positive = boxer's right). */
  slip: number;
  /** The guarding hand falls from the face: the common mistake. */
  guardDrop: number;
}

export const LEAD_FOOT: FootSpot = [-0.14, 0.2];
export const REAR_FOOT: FootSpot = [0.17, -0.2];

export const GUARD_POSE: PoseParams = {
  leadHand: 0,
  rearHand: 0,
  leadFoot: LEAD_FOOT,
  rearFoot: REAR_FOOT,
  body: [0, 0],
  weight: 0.5,
  rearPivot: 0,
  feetTurn: 0,
  slip: 0,
  guardDrop: 0,
};

const FOOT_LIFT = 0.035;
const LEAD_FOOT_ANGLE = 35;
const REAR_FOOT_ANGLE = 50;
const rad = (deg: number) => (deg * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpSpot = (a: FootSpot, b: FootSpot, t: number): FootSpot => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
];
export const sameSpot = (a: FootSpot, b: FootSpot): boolean =>
  Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.005;

export interface FigureJoints {
  leadShoulder: Vec3;
  rearShoulder: Vec3;
  leadElbow: Vec3;
  rearElbow: Vec3;
  leadWrist: Vec3;
  rearWrist: Vec3;
  leadHip: Vec3;
  rearHip: Vec3;
  leadKnee: Vec3;
  rearKnee: Vec3;
  leadAnkle: Vec3;
  rearAnkle: Vec3;
  leadToe: Vec3;
  rearToe: Vec3;
  leadThumb: Vec3;
  rearThumb: Vec3;
  hip: Vec3;
  neck: Vec3;
  head: Vec3;
  chin: Vec3;
}

export interface FigurePose {
  joints: FigureJoints;
  weight: number;
  /** Feet off the ground right now, so every view can point at them. */
  moving: { lead: boolean; rear: boolean };
  lead: LeadSide;
}

/** Pose part-way (0 to 1) from one keyframe to the next. */
export function poseBetween(
  from: PoseParams,
  to: PoseParams,
  progress: number,
  lead: LeadSide = 'left'
): FigurePose {
  const t = progress * progress * (3 - 2 * progress);
  const lift = Math.sin(Math.PI * progress) * FOOT_LIFT;
  const airborne = progress > 0.02 && progress < 0.98;
  const moving = {
    lead: airborne && !sameSpot(from.leadFoot, to.leadFoot),
    rear: airborne && !sameSpot(from.rearFoot, to.rearFoot),
  };
  const now: PoseParams = {
    leadHand: lerp(from.leadHand, to.leadHand, t),
    rearHand: lerp(from.rearHand, to.rearHand, t),
    leadFoot: lerpSpot(from.leadFoot, to.leadFoot, t),
    rearFoot: lerpSpot(from.rearFoot, to.rearFoot, t),
    body: lerpSpot(from.body, to.body, t),
    weight: lerp(from.weight, to.weight, t),
    rearPivot: lerp(from.rearPivot, to.rearPivot, t),
    feetTurn: lerp(from.feetTurn, to.feetTurn, t),
    slip: lerp(from.slip, to.slip, t),
    guardDrop: lerp(from.guardDrop, to.guardDrop, t),
  };
  const joints = buildJoints(now, moving.lead ? lift : 0, moving.rear ? lift : 0);
  return {
    joints: lead === 'left' ? joints : mirrorJoints(joints),
    weight: now.weight,
    moving,
    lead,
  };
}

function buildJoints(p: PoseParams, leadLift: number, rearLift: number): FigureJoints {
  const jab = p.leadHand;
  const cross = p.rearHand;
  const torso = rad(48 + 16 * jab - 52 * cross);
  const pelvis = rad(42 + 8 * jab - 34 * cross);
  const across = vec(-Math.cos(torso), 0, Math.sin(torso));
  const acrossHip = vec(-Math.cos(pelvis), 0, Math.sin(pelvis));
  const [bx, bz] = p.body;
  const push = 0.05 * Math.max(jab, cross);
  const duck = Math.abs(p.slip) * 0.45;

  const hip = vec(bx + p.slip * 0.25, 0.86 - duck, bz + push * 0.6);
  const neck = vec(bx + p.slip * 0.8, 1.37 - duck * 1.2, bz + 0.05 + push);
  const head = vec(bx + p.slip, 1.565 - duck * 1.4, bz + 0.1 + push);
  const chin = add(head, vec(0, -0.09, 0.07));

  const leadShoulder = add(neck, add(scale(across, 0.185), vec(0, -0.01 + 0.05 * jab, 0)));
  const rearShoulder = add(neck, add(scale(across, -0.185), vec(0, -0.01 + 0.04 * cross, 0)));
  const leadHip = add(hip, scale(acrossHip, 0.1));
  const rearHip = add(hip, scale(acrossHip, -0.1));

  const leadGuard = add(chin, vec(-0.11, 0.015, 0.2));
  const rearGuard = add(chin, vec(0.085, 0, 0.05));
  const fallen = vec(0.2 + bx, 1.1, 0.2 + bz);
  const leadArm = solveLimb(
    leadShoulder,
    mix(leadGuard, add(leadShoulder, vec(0.06, 0.035, 0.55)), jab),
    0.29,
    0.27,
    vec(-0.2 * (1 - jab) - 0.12 * jab, -1, -0.9 * (1 - jab))
  );
  const rearArm = solveLimb(
    rearShoulder,
    mix(mix(rearGuard, add(rearShoulder, vec(-0.1, 0.045, 0.55)), cross), fallen, p.guardDrop),
    0.29,
    0.27,
    vec(0.3 - 0.15 * cross, -1, -0.15)
  );

  const heel = 0.04 + 0.03 * p.rearPivot;
  const leadAnkle = vec(p.leadFoot[0], 0.08 + leadLift, p.leadFoot[1]);
  const rearAnkle = vec(p.rearFoot[0], 0.08 + heel + rearLift, p.rearFoot[1]);
  const leadLeg = solveLimb(leadHip, leadAnkle, 0.42, 0.42, vec(-0.12, 0, 1));
  const rearLeg = solveLimb(rearHip, rearAnkle, 0.42, 0.42, vec(0.45 - 0.4 * p.rearPivot, 0, 1));
  const toe = (angle: number, drop: number) =>
    vec(Math.sin(rad(angle)) * 0.15, -drop, Math.cos(rad(angle)) * 0.15);

  return {
    leadShoulder,
    rearShoulder,
    leadElbow: leadArm.joint,
    rearElbow: rearArm.joint,
    leadWrist: leadArm.tip,
    rearWrist: rearArm.tip,
    leadHip,
    rearHip,
    leadKnee: leadLeg.joint,
    rearKnee: rearLeg.joint,
    leadAnkle: leadLeg.tip,
    rearAnkle: rearLeg.tip,
    leadToe: add(leadLeg.tip, toe(LEAD_FOOT_ANGLE + p.feetTurn, 0.05)),
    rearToe: add(rearLeg.tip, toe(REAR_FOOT_ANGLE - 40 * p.rearPivot + p.feetTurn, 0.05 + heel)),
    leadThumb: add(leadArm.tip, thumbOffset(jab, 1)),
    rearThumb: add(rearArm.tip, thumbOffset(cross, -1)),
    hip,
    neck,
    head,
    chin,
  };
}

/** The fist turns over only at the end of the punch. */
function thumbOffset(extension: number, inward: number): Vec3 {
  const turned = Math.max(0, (extension - 0.55) / 0.45);
  return scale(unit(mix(vec(0.35 * inward, 1, -0.2), vec(inward, 0.05, 0), turned)), 0.05);
}

function mirrorJoints(joints: FigureJoints): FigureJoints {
  const flipped = Object.entries(joints).map(([name, p]) => [name, vec(-p.x, p.y, p.z)]);
  return Object.fromEntries(flipped) as FigureJoints;
}

export const elbowAngle = ({ joints: j }: FigurePose): number =>
  angleAt(j.leadShoulder, j.leadElbow, j.leadWrist);

/* ------------------------------------------------------------- drawing */

export type FigureView = 'front' | 'side' | 'top';

/** What a shape represents; each surface maps roles to its own colours. */
export type FigureRole =
  | 'ink'
  | 'body'
  | 'shade'
  | 'glove'
  | 'gloveDark'
  | 'shorts'
  | 'shoe'
  | 'mark'
  | 'ghost';

export type FigureShape =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; width: number; role: FigureRole; dashed?: boolean }
  | { kind: 'poly'; points: [number, number][]; width: number; role: FigureRole }
  | { kind: 'oval'; cx: number; cy: number; rx: number; ry: number; rotate?: number; role: FigureRole; outline?: FigureRole; hollow?: boolean };

/** What a view shows, in the units its shapes are drawn in. */
export interface ViewArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const FIGURE_AREA: ViewArea = { x: 0, y: 0, width: 300, height: 380 };

const SCALE = 196;
const SIDE_CAMERA = 74;

interface Projected {
  x: number;
  y: number;
  depth: number;
  k: number;
}

/** Front (as in a mirror) or side view, painted back to front. */
export function drawFigure(pose: FigurePose, view: 'front' | 'side'): FigureShape[] {
  const front = view === 'front';
  // The side camera stands on the open side, where both hands stay visible.
  const camera = rad(front ? 0 : pose.lead === 'left' ? -SIDE_CAMERA : SIDE_CAMERA);
  const flip = front ? 1 : -1;
  const project = (p: Vec3): Projected => {
    const z = p.z - (front ? 0 : 0.26);
    const depth = p.z * Math.cos(camera) - p.x * Math.sin(camera);
    const k = SCALE * (1 + depth * 0.1);
    return {
      x: 150 + flip * (p.x * Math.cos(camera) + z * Math.sin(camera)) * k,
      y: 352 - p.y * SCALE - (p.y - 1) * depth * 14,
      depth,
      k,
    };
  };

  const layers: { depth: number; shapes: FigureShape[] }[] = [];
  const push = (depth: number, shapes: FigureShape[]) => layers.push({ depth, shapes });
  const bone = (a: Vec3, b: Vec3, width: number, role: FigureRole, lift = 0, extra: FigureShape[] = []) => {
    const [p, q] = [project(a), project(b)];
    push((p.depth + q.depth) / 2 + lift, [...stroke(p, q, width, role), ...extra]);
  };
  const plate = (points: Vec3[], width: number, role: FigureRole, lift: number) => {
    const projected = points.map(project);
    const outline = projected.map((p): [number, number] => [p.x, p.y]);
    push(projected.reduce((sum, p) => sum + p.depth, 0) / projected.length + lift, [
      { kind: 'poly', points: outline, width: width + 4, role: 'ink' },
      { kind: 'poly', points: outline, width, role },
    ]);
  };

  const j = pose.joints;
  const legs = [
    { hip: j.leadHip, knee: j.leadKnee, ankle: j.leadAnkle, toe: j.leadToe, moving: pose.moving.lead },
    { hip: j.rearHip, knee: j.rearKnee, ankle: j.rearAnkle, toe: j.rearToe, moving: pose.moving.rear },
  ];
  for (const leg of legs) {
    bone(leg.knee, leg.ankle, 17, 'body');
    bone(leg.ankle, leg.toe, 16, 'shoe', 0.01);
    const cuff = mix(leg.hip, leg.knee, 0.55);
    bone(leg.hip, leg.knee, 22, 'body', 0, stroke(project(leg.hip), project(cuff), 29, 'shorts'));
    if (leg.moving) {
      const foot = project(mix(leg.ankle, leg.toe, 0.5));
      push(9, [{ kind: 'oval', cx: foot.x, cy: foot.y, rx: 27, ry: 21, role: 'mark', hollow: true }]);
    }
  }

  const waist = mix(j.hip, j.neck, 0.22);
  plate(
    [j.leadShoulder, j.rearShoulder, add(waist, sub(j.rearHip, j.hip)), add(waist, sub(j.leadHip, j.hip))],
    24,
    'body',
    0
  );
  const belt = vec(0, 0.09, 0);
  plate([add(j.leadHip, belt), add(j.rearHip, belt), j.rearHip, j.leadHip], 26, 'shorts', -0.03);
  bone(j.neck, mix(j.neck, j.head, 0.45), 17, 'shade');
  push(project(j.head).depth + 0.02, drawHead(project(j.head), project(add(j.head, vec(0, 0, 0.1))), front));

  const arms = [
    { shoulder: j.leadShoulder, elbow: j.leadElbow, wrist: j.leadWrist, thumb: j.leadThumb, fallen: false },
    {
      shoulder: j.rearShoulder,
      elbow: j.rearElbow,
      wrist: j.rearWrist,
      thumb: j.rearThumb,
      fallen: j.rearWrist.y < j.chin.y - 0.15,
    },
  ];
  for (const arm of arms) {
    bone(arm.shoulder, arm.elbow, 18, 'body', 0.02);
    bone(arm.elbow, arm.wrist, 15, 'body', 0.04);
    const fist = project(arm.wrist);
    push(fist.depth + 0.2, drawGlove(fist, project(arm.thumb), arm.fallen));
  }

  return layers.sort((a, b) => a.depth - b.depth).flatMap((layer) => layer.shapes);
}

function stroke(p: Projected, q: Projected, width: number, role: FigureRole): FigureShape[] {
  const line = { kind: 'line', x1: p.x, y1: p.y, x2: q.x, y2: q.y } as const;
  return [
    { ...line, width: width + 4, role: 'ink' },
    { ...line, width, role },
  ];
}

function drawHead(at: Projected, nose: Projected, front: boolean): FigureShape[] {
  const r = 0.108 * at.k;
  const ahead = nose.x - at.x;
  const eyes = front ? [-r * 0.36, r * 0.36] : [ahead * 0.62];
  const mouth = front ? [-r * 0.25, r * 0.25] : [ahead * 0.5, ahead * 0.5 + Math.sign(ahead) * r * 0.28];
  return [
    { kind: 'oval', cx: at.x, cy: at.y, rx: r * 0.88, ry: r * 1.08, role: 'body', outline: 'ink' },
    ...eyes.map((dx): FigureShape => ({ kind: 'oval', cx: at.x + dx, cy: at.y, rx: 2.3, ry: 2.3, role: 'ink' })),
    { kind: 'line', x1: at.x + mouth[0], y1: at.y + r * 0.55, x2: at.x + mouth[1], y2: at.y + r * 0.55, width: 2, role: 'ink' },
  ];
}

function drawGlove(fist: Projected, thumb: Projected, fallen: boolean): FigureShape[] {
  const r = 0.066 * fist.k;
  const shapes: FigureShape[] = [
    { kind: 'oval', cx: thumb.x, cy: thumb.y, rx: r * 0.5, ry: r * 0.5, role: 'gloveDark', outline: 'ink' },
    { kind: 'oval', cx: fist.x, cy: fist.y, rx: r, ry: r, role: 'glove', outline: 'ink' },
    {
      kind: 'oval',
      cx: (fist.x * 2 + thumb.x) / 3,
      cy: (fist.y * 2 + thumb.y) / 3,
      rx: r * 0.4,
      ry: r * 0.4,
      role: 'gloveDark',
    },
  ];
  if (fallen) shapes.push({ kind: 'oval', cx: fist.x, cy: fist.y, rx: r + 9, ry: r + 9, role: 'mark', hollow: true });
  return shapes;
}

/** Where a foot stood and where it is going, for the path on the floor. */
export interface FloorPath {
  from: PoseParams;
  to: PoseParams;
}

const FLOOR_SCALE = 270;

/** The floor seen from above, opponent at the top, as if looking at your feet. */
export function drawFloor(pose: FigurePose, path?: FloorPath): FigureShape[] {
  const side = pose.lead === 'left' ? 1 : -1;
  const at = (x: number, z: number): [number, number] => [150 + x * FLOOR_SCALE, 185 - z * FLOOR_SCALE];
  const j = pose.joints;
  const shapes: FigureShape[] = [];

  if (path) {
    const moves: [FootSpot, FootSpot][] = [
      [path.from.leadFoot, path.to.leadFoot],
      [path.from.rearFoot, path.to.rearFoot],
    ];
    for (const [from, to] of moves) {
      if (sameSpot(from, to)) continue;
      const [x1, y1] = at(from[0] * side, from[1]);
      const [x2, y2] = at(to[0] * side, to[1]);
      shapes.push({ kind: 'oval', cx: x1, cy: y1, rx: 15, ry: 15, role: 'ghost', hollow: true });
      shapes.push({ kind: 'line', x1, y1, x2, y2, width: 5, role: 'mark', dashed: true });
      shapes.push(...arrowHead([x1, y1], [x2, y2]));
    }
  }

  const feet = [
    { ankle: j.leadAnkle, toe: j.leadToe, load: pose.weight, heelUp: false },
    { ankle: j.rearAnkle, toe: j.rearToe, load: 1 - pose.weight, heelUp: true },
  ];
  for (const { ankle, toe, load, heelUp } of feet) {
    const [ax, ay] = at(ankle.x, ankle.z);
    const [tx, ty] = at(toe.x, toe.z);
    const angle = (Math.atan2(tx - ax, ay - ty) * 180) / Math.PI;
    const point = (t: number): [number, number] => [ax + (tx - ax) * t, ay + (ty - ay) * t];
    const [bx, by] = point(0.75);
    const [hx, hy] = point(-0.12);
    // The heel is drawn hollow when it stays off the floor.
    shapes.push({ kind: 'oval', cx: hx, cy: hy, rx: 11, ry: 13, rotate: angle, role: 'shoe', outline: 'ink', hollow: heelUp });
    shapes.push({ kind: 'oval', cx: bx, cy: by, rx: 15, ry: 23, rotate: angle, role: 'shoe', outline: 'ink' });
    shapes.push({ kind: 'oval', cx: bx, cy: by, rx: 4 + 9 * load, ry: 4 + 9 * load, role: 'ink' });
  }
  return shapes;
}

function arrowHead([x1, y1]: [number, number], [x2, y2]: [number, number]): FigureShape[] {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return [2.5, -2.5].map((turn) => ({
    kind: 'line',
    x1: x2,
    y1: y2,
    x2: x2 + Math.cos(angle + turn) * 14,
    y2: y2 + Math.sin(angle + turn) * 14,
    width: 5,
    role: 'mark',
  }));
}
