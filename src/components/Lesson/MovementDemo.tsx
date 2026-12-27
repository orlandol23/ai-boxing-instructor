import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FIGURE_SIZE, FLOOR_SIZE, drawFigure, drawFloor, poseBetween } from '../../engine/lesson/demoFigure';
import type { LeadSide } from '../../engine/lesson/moveValidator';
import { demoMoment, stepMoment } from '../../engine/lesson/movements';
import type { Movement } from '../../engine/lesson/movements';
import { FigureSvg } from './FigureSvg';

interface MovementDemoProps {
  movement: Movement;
  lead: LeadSide;
  playing: boolean;
  /** Only the figure and its feet, for when the camera shares the screen. */
  compact?: boolean;
}

const prefersStill = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One movement in four steps, seen from the front, the side and above.
 * The feet always have their own view and their own words.
 */
export function MovementDemo({ movement, lead, playing, compact = false }: MovementDemoProps) {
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
    <div className="flex flex-col gap-3">
      <div className={`grid items-end gap-2 rounded-xl bg-[#1b4fb5] p-2 text-white ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
        <View label={t('lesson.view.front')}>
          <FigureSvg shapes={views.front} {...FIGURE_SIZE} label={t('lesson.view.front')} />
        </View>
        {!compact && (
          <View label={t('lesson.view.side')}>
            <FigureSvg shapes={views.side} {...FIGURE_SIZE} label={t('lesson.view.side')} />
          </View>
        )}
        <View label={t('lesson.view.top')} wide={!compact}>
          <FigureSvg shapes={views.top} {...FLOOR_SIZE} label={t('lesson.view.top')} />
        </View>
      </div>

      <div className="grid grid-cols-4 gap-1">
        {movement.steps.map((step, i) => (
          <button
            key={step.labelKey}
            type="button"
            aria-pressed={moment.step === i}
            onClick={() => setHeld(held === i ? null : i)}
            className={`border-b-4 px-1 text-center font-display text-base font-bold transition-colors ${
              moment.step === i ? 'border-primary text-fg' : 'border-line text-fg-muted'
            }`}
          >
            {t(step.labelKey)}
          </button>
        ))}
      </div>
      <p className="min-h-14 text-lg leading-snug text-fg">{t(movement.steps[moment.step].captionKey)}</p>

      {!compact && <FeetGuide movement={movement} />}
    </div>
  );
}

function View({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <figure className={wide ? 'col-span-2 mx-auto w-full max-w-56 sm:col-span-1' : ''}>
      {children}
      <figcaption className="text-center text-sm font-medium">{label}</figcaption>
    </figure>
  );
}

function FeetGuide({ movement }: { movement: Movement }) {
  const { t } = useTranslation();
  const { startKey, leadKey, rearKey, endKey } = movement.feet;
  const rows: [string, string][] = [
    ['lesson.feet.start', startKey],
    ['lesson.feet.lead', leadKey],
    ['lesson.feet.rear', rearKey],
    ['lesson.feet.end', endKey],
  ];
  return (
    <section className="rounded-xl border border-line-strong bg-surface p-4">
      <h2 className="font-display text-lg font-bold text-fg">{t('lesson.feet.title')}</h2>
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-semibold text-accent">{t(label)}</dt>
            <dd className="text-fg">{t(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-fg-muted">{t('lesson.view.topHint')}</p>
    </section>
  );
}
