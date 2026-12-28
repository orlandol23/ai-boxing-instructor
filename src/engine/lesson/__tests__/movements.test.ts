import { describe, expect, it } from 'vitest';
import en from '../../../i18n/locales/en';
import ptBR from '../../../i18n/locales/pt-BR';
import { FIGURE_AREA, GUARD_POSE, drawFigure, drawFloor, elbowAngle, poseBetween } from '../demoFigure';
import { MOVEMENTS, STEP_COUNT, demoDuration, demoMoment, floorArea, stepMoment } from '../movements';
import type { Movement } from '../movements';

const movements = Object.values(MOVEMENTS);

function text(bundle: unknown, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], bundle);
  return typeof value === 'string' ? value : undefined;
}

const eachMoment = (movement: Movement) =>
  Array.from({ length: 200 }, (_, i) => demoMoment(movement, (demoDuration(movement) * i) / 200));

describe.each(movements.map((m) => [m.id, m] as const))('movement %s', (_, movement) => {
  it('says what both feet do, where they start and where they end', () => {
    const { startKey, leadKey, rearKey, endKey, voiceKey } = movement.feet;
    for (const key of [startKey, leadKey, rearKey, endKey, voiceKey]) {
      for (const bundle of [en, ptBR]) expect(text(bundle, key), key).toBeTruthy();
    }
  });

  it('is taught in four steps, each with a label and a caption', () => {
    expect(movement.steps).toHaveLength(STEP_COUNT);
    expect(new Set(movement.frames.map((f) => f.step)).size).toBe(STEP_COUNT);
    for (const { labelKey, captionKey } of movement.steps) {
      for (const bundle of [en, ptBR]) {
        expect(text(bundle, labelKey), labelKey).toBeTruthy();
        expect(text(bundle, captionKey), captionKey).toBeTruthy();
      }
    }
  });

  it('starts and ends in the same base', () => {
    expect(movement.frames[0].pose).toEqual(GUARD_POSE);
    expect(movement.frames.at(-1)?.pose).toEqual(GUARD_POSE);
  });

  it('never crosses the feet or brings them together', () => {
    for (const { from, to, progress } of eachMoment(movement)) {
      const { leadAnkle, rearAnkle } = poseBetween(from, to, progress).joints;
      expect(rearAnkle.x - leadAnkle.x).toBeGreaterThan(0.08);
      expect(Math.hypot(rearAnkle.x - leadAnkle.x, rearAnkle.z - leadAnkle.z)).toBeGreaterThan(0.3);
    }
  });

  it('moves one foot at a time', () => {
    for (const { from, to, progress } of eachMoment(movement)) {
      const { lead, rear } = poseBetween(from, to, progress).moving;
      expect(lead && rear).toBe(false);
    }
  });

  it('stays inside every view, for both stances', () => {
    for (const { from, to, progress } of eachMoment(movement)) {
      for (const lead of ['left', 'right'] as const) {
        const pose = poseBetween(from, to, progress, lead);
        const surfaces = [
          [drawFigure(pose, 'front'), FIGURE_AREA],
          [drawFigure(pose, 'side'), FIGURE_AREA],
          [drawFloor(pose, { from, to }), floorArea(movement, lead)],
        ] as const;
        for (const [shapes, { x, y, width, height }] of surfaces) {
          for (const shape of shapes) {
            if (shape.kind !== 'oval') continue;
            expect(shape.cx - shape.rx).toBeGreaterThanOrEqual(x);
            expect(shape.cx + shape.rx).toBeLessThanOrEqual(x + width);
            expect(shape.cy - shape.ry).toBeGreaterThanOrEqual(y);
            expect(shape.cy + shape.ry).toBeLessThanOrEqual(y + height);
          }
        }
      }
    }
  });
});

describe('footwork of each punch', () => {
  const feetOf = (movement: Movement) => movement.frames.map(({ pose }) => [pose.leadFoot, pose.rearFoot]);

  it.each(['jab', 'cross', 'slip'] as const)('%s keeps both feet in place', (id) => {
    for (const feet of feetOf(MOVEMENTS[id])) {
      expect(feet).toEqual([GUARD_POSE.leadFoot, GUARD_POSE.rearFoot]);
    }
  });

  it('jab with a step moves the lead foot first and the rear foot by the same distance', () => {
    const { leadFoot, rearFoot } = GUARD_POSE;
    const [, reach, , follow] = MOVEMENTS.jabStep.frames.map((f) => f.pose);
    expect(reach.leadFoot[1]).toBeGreaterThan(leadFoot[1]);
    expect(reach.rearFoot).toEqual(rearFoot);
    expect(follow.rearFoot[1] - rearFoot[1]).toBeCloseTo(follow.leadFoot[1] - leadFoot[1]);
  });

  it('the jab lands with a straight arm and the cross turns the rear foot', () => {
    const jab = stepMoment(MOVEMENTS.jab, 2);
    expect(elbowAngle(poseBetween(jab.from, jab.to, 1))).toBeGreaterThan(155);
    expect(MOVEMENTS.cross.frames[2].pose.rearPivot).toBe(1);
  });

  it('feet that stay put are drawn larger than feet that travel', () => {
    const height = (id: 'jab' | 'jabStep') => floorArea(MOVEMENTS[id], 'left').height;
    expect(height('jab')).toBeLessThan(height('jabStep'));
  });

  it('a southpaw is the mirror image', () => {
    const { from, to } = stepMoment(MOVEMENTS.jab, 2);
    const left = poseBetween(from, to, 1, 'left').joints;
    const right = poseBetween(from, to, 1, 'right').joints;
    expect(right.leadWrist.x).toBeCloseTo(-left.leadWrist.x);
    expect(right.leadAnkle.z).toBeCloseTo(left.leadAnkle.z);
  });
});
