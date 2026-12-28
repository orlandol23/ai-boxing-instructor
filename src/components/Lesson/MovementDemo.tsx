import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FIGURE_AREA, drawFigure, drawFloor, poseBetween } from '../../engine/lesson/demoFigure';
import type { FigureShape, ViewArea } from '../../engine/lesson/demoFigure';
import type { LeadSide } from '../../engine/lesson/moveValidator';
import { demoMoment, floorArea, stepMoment } from '../../engine/lesson/movements';
import type { Movement } from '../../engine/lesson/movements';
import { FigureSvg } from './FigureSvg';

interface MovementDemoProps {
  movement: Movement;
  lead: LeadSide;
  playing: boolean;
  /** During reps: only the front view and the feet. */
  compact?: boolean;
  /** Leaves the first column to the camera. */
  besideCamera?: boolean;
}

const prefersStill = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One movement in four steps, seen from the front, the side and above.
 * The feet always have their own view. Its parts are cells of the caller's
 * two-column grid, so the camera can sit next to the figure.
 */
export function MovementDemo({ movement, lead, playing, compact = false, besideCamera = false }: MovementDemoProps) {
  const { t } = useTranslation();
  const [elapsed, setElapsed] = useState(0);
  const [held, setHeld] = useState<number | null>(() => (prefersStill() ? 0 : null));
  const moving = playing && held === null;

  useEffect(() => {
    if (!moving) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(100, Math.max(0, now - last));
      last = now;
      setElapsed((value) => value + step);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [moving]);

  const floor = useMemo(() => floorArea(movement, lead), [movement, lead]);
  const moment = held === null ? demoMoment(movement, elapsed) : stepMoment(movement, held);
  const views = useMemo(() => {
    const pose = poseBetween(moment.from, moment.to, moment.progress, lead);
    return {
      front: drawFigure(pose, 'front'),
      side: drawFigure(pose, 'side'),
      top: drawFloor(pose, { from: moment.from, to: moment.to }),
    };
  }, [moment.from, moment.to, moment.progress, lead]);

  return (
    <>
      <div
        className={`flex min-h-0 gap-2 rounded-xl bg-[#1b4fb5] p-2 text-white ${besideCamera ? 'flex-col' : 'col-span-2'}`}
      >
        <View label={t('lesson.view.front')} shapes={views.front} area={FIGURE_AREA} />
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          {!compact && <View label={t('lesson.view.side')} shapes={views.side} area={FIGURE_AREA} />}
          <View label={t('lesson.view.top')} shapes={views.top} area={floor} />
        </div>
      </div>

      <div className="col-span-2 grid grid-cols-4 gap-1">
        {movement.steps.map((step, i) => (
          <button
            key={step.labelKey}
            type="button"
            aria-pressed={moment.step === i}
            onClick={() => setHeld(held === i ? null : i)}
            className={`border-b-4 text-center font-display text-base font-bold transition-colors ${
              moment.step === i ? 'border-primary text-fg' : 'border-line text-fg-muted'
            }`}
          >
            {t(step.labelKey)}
          </button>
        ))}
      </div>

      {!compact && (
        <>
          <p className="col-span-2 min-h-12 text-base leading-snug text-fg">
            {t(movement.steps[moment.step].captionKey)}
          </p>
          <FeetGuide movement={movement} />
        </>
      )}
    </>
  );
}

function View({ label, shapes, area }: { label: string; shapes: FigureShape[]; area: ViewArea }) {
  return (
    <figure className="flex min-h-0 flex-1 flex-col">
      <FigureSvg shapes={shapes} area={area} label={label} />
      <figcaption className="text-center text-xs font-medium">{label}</figcaption>
    </figure>
  );
}

/** What each foot does. Short screens keep only the two feet. */
function FeetGuide({ movement }: { movement: Movement }) {
  const { t } = useTranslation();
  const { startKey, leadKey, rearKey, endKey } = movement.feet;
  const rows: [label: string, value: string, essential: boolean][] = [
    ['lesson.feet.start', startKey, false],
    ['lesson.feet.lead', leadKey, true],
    ['lesson.feet.rear', rearKey, true],
    ['lesson.feet.end', endKey, false],
  ];
  return (
    <section
      aria-label={t('lesson.feet.title')}
      className="col-span-2 rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm leading-snug"
    >
      <dl className="flex flex-col gap-1">
        {rows.map(([label, value, essential]) => (
          <div key={label} className={`gap-2 ${essential ? 'flex' : 'hidden tall:flex'}`}>
            <dt className="w-24 shrink-0 font-semibold text-accent">{t(label)}</dt>
            <dd className="min-w-0 flex-1 text-fg">{t(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1 hidden text-fg-muted tall:block">{t('lesson.view.topHint')}</p>
    </section>
  );
}
