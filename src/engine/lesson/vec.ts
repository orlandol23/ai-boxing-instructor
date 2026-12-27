/** Minimal 3D vector helpers shared by the demo figure and the validator. */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const vec = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
export const add = (a: Vec3, b: Vec3): Vec3 => vec(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: Vec3, b: Vec3): Vec3 => vec(a.x - b.x, a.y - b.y, a.z - b.z);
export const scale = (a: Vec3, k: number): Vec3 => vec(a.x * k, a.y * k, a.z * k);
export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const length = (a: Vec3): number => Math.hypot(a.x, a.y, a.z);
export const unit = (a: Vec3): Vec3 => scale(a, 1 / (length(a) || 1));
export const mix = (a: Vec3, b: Vec3, t: number): Vec3 => add(scale(a, 1 - t), scale(b, t));

/** Angle at `b`, in degrees, for the path a-b-c. */
export function angleAt(a: Vec3, b: Vec3, c: Vec3): number {
  const cos = dot(unit(sub(a, b)), unit(sub(c, b)));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
}

/** Two-bone inverse kinematics: middle joint and the tip actually reached. */
export function solveLimb(
  root: Vec3,
  tip: Vec3,
  upper: number,
  lower: number,
  pole: Vec3
): { joint: Vec3; tip: Vec3 } {
  const reach = sub(tip, root);
  const dir = unit(reach);
  const span = Math.min(length(reach), upper + lower - 0.004);
  const along = (upper * upper - lower * lower + span * span) / (2 * span);
  const bend = Math.sqrt(Math.max(0, upper * upper - along * along));
  const side = unit(sub(pole, scale(dir, dot(pole, dir))));
  return {
    joint: add(add(root, scale(dir, along)), scale(side, bend)),
    tip: add(root, scale(dir, span)),
  };
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[sorted.length >> 1];
}
