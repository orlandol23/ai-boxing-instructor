import { useCallback, useMemo, useRef, useState } from 'react';
import { useProfiles } from '../contexts/ProfileContext';
import { LessonCamera } from '../components/Lesson/LessonCamera';
import {
  MISTAKE_RUNS,
  PERSONAL_RUNS,
  RUN_LENGTH,
  countVerdict,
  emptyCount,
  runPassed,
  totalOf,
} from '../engine/lesson/accuracy';
import type { AccuracyRun, VerdictCount } from '../engine/lesson/accuracy';
import { CALL_EVERY_MS } from '../engine/lesson/lessons';
import type { Cue, Segment } from '../engine/lesson/lessons';
import type { PoseSample, Verdict } from '../engine/lesson/moveValidator';
import { useLessonAudio } from '../hooks/useLessonAudio';
import { useLessonPlayer } from '../hooks/useLessonPlayer';
import { useRepCheck } from '../hooks/useRepCheck';
import { useWakeLock } from '../hooks/useWakeLock';
import { lessonProfile, loadLesson, saveLesson, withRun } from '../services/lessonStore';
import { useCopy } from '../theme/copy';

const GET_READY_MS = 6000;

/** Twenty calls in a row: known reps in, verdicts counted. */
const RUN_SEGMENT: Segment = {
  kind: 'practice',
  titleKey: 'lesson.accuracy.title',
  check: 'jab',
  durationMs: GET_READY_MS + RUN_LENGTH * CALL_EVERY_MS,
  cues: Array.from({ length: RUN_LENGTH }, (_, i): Cue => ({
    at: GET_READY_MS + i * CALL_EVERY_MS,
    kind: 'call',
    key: 'lesson.call.jab',
    check: 'jab',
  })),
};
const RUN_TIMELINE = [RUN_SEGMENT];

/** Body points of a finished run, kept in memory only until saved or left. */
interface RecordedRep {
  verdict: Verdict;
  samples: PoseSample[];
}

/** Measures whether the feedback is right about this person, on this phone. */
export function AccuracyPage() {
  const { t } = useCopy();
  const { activeProfile } = useProfiles();
  const profileId = activeProfile?.id ?? '';
  const kid = activeProfile?.isKid ?? false;
  const [doc, setDoc] = useState(loadLesson);
  const [run, setRun] = useState<AccuracyRun | null>(null);
  const audio = useLessonAudio();
  const profile = lessonProfile(doc, profileId);
  const results = useMemo(() => ({ ...doc.shared, ...profile.personal }), [doc.shared, profile.personal]);
  const [recorded, setRecorded] = useState<{ run: AccuracyRun; reps: RecordedRep[] } | null>(null);

  const finish = useCallback(
    (done: AccuracyRun, count: VerdictCount, reps: RecordedRep[]) => {
      const next = withRun(doc, profileId, done, count);
      setDoc(next);
      saveLesson(next);
      setRecorded({ run: done, reps });
      setRun(null);
    },
    [doc, profileId]
  );

  const runs = [...PERSONAL_RUNS, ...(kid ? [] : MISTAKE_RUNS)];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
        <h1 className="font-display text-title font-bold text-fg">{t('lesson.accuracy.title')}</h1>
        {run ? (
          <AccuracyRunner run={run} lead={profile.lead} audio={audio} onFinish={finish} onStop={() => setRun(null)} />
        ) : (
          <>
            <p className="text-fg">{t('lesson.accuracy.body')}</p>
            <p className="text-fg-muted">{t('lesson.camera.place')}</p>
            <p className="text-fg-muted">{t('lesson.accuracy.privacy')}</p>
            <p className="text-fg-muted">{t('lesson.accuracy.adultOnly')}</p>
            <ul className="flex flex-col gap-3">
              {runs.map((item) => {
                const count = results[item];
                return (
                  <li key={item} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
                    <div>
                      <p className="font-semibold text-fg">{t(`lesson.accuracy.run.${item}`)}</p>
                      <p className="text-sm text-fg-muted">
                        {count
                          ? `${t(runPassed(item, count) ? 'lesson.accuracy.passed' : 'lesson.accuracy.failed')}. ${t('lesson.accuracy.result', { ...count })}`
                          : t('lesson.accuracy.pending')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        audio.unlock();
                        setRecorded(null);
                        setRun(item);
                      }}
                      className="shrink-0 rounded-lg bg-primary px-4 font-bold text-on-primary"
                    >
                      {t('lesson.accuracy.begin')}
                    </button>
                  </li>
                );
              })}
            </ul>
            {recorded && (
              <button
                type="button"
                onClick={() => savePoints(recorded.run, recorded.reps)}
                className="rounded-lg border border-line-strong bg-surface-2 px-4 font-semibold text-fg"
              >
                {t('lesson.accuracy.export')}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

interface AccuracyRunnerProps {
  run: AccuracyRun;
  lead: 'left' | 'right';
  audio: ReturnType<typeof useLessonAudio>;
  onFinish: (run: AccuracyRun, count: VerdictCount, reps: RecordedRep[]) => void;
  onStop: () => void;
}

function AccuracyRunner({ run, lead, audio, onFinish, onStop }: AccuracyRunnerProps) {
  const { t } = useCopy();
  const [count, setCount] = useState(emptyCount);
  const repsRef = useRef<RecordedRep[]>([]);
  const countRef = useRef(emptyCount());

  // Silent on purpose: hearing the verdicts would change the next reps.
  const onVerdict = useCallback(
    (verdict: Verdict, samples: PoseSample[]) => {
      repsRef.current.push({ verdict, samples });
      countRef.current = countVerdict(countRef.current, verdict);
      setCount(countRef.current);
      if (totalOf(countRef.current) >= RUN_LENGTH) onFinish(run, countRef.current, repsRef.current);
    },
    [run, onFinish]
  );
  const { addSample, expect } = useRepCheck(lead, onVerdict);
  const onCue = useCallback(
    (cue: Cue, now: number) => {
      if (cue.kind !== 'call' || !cue.check) return;
      audio.say(cue.key, { cutIn: true });
      expect(cue.check, now);
    },
    [audio, expect]
  );
  useLessonPlayer(RUN_TIMELINE, onCue);
  useWakeLock(true);

  return (
    <div className="fixed inset-0 z-20 flex flex-col gap-2 bg-bg p-3">
      <p className="text-center font-display text-title font-bold text-fg">{t(`lesson.accuracy.run.${run}`)}</p>
      <p role="status" className="num text-center text-hud-value font-bold text-fg">
        {t('lesson.accuracy.progress', { done: totalOf(count), total: RUN_LENGTH })}
      </p>
      <div className="mx-auto grid min-h-0 w-full max-w-2xl flex-1">
        <LessonCamera onSample={addSample} />
      </div>
      <button
        type="button"
        onClick={onStop}
        className="tap-training rounded-xl border border-line-strong bg-surface-2 font-display text-lg font-bold text-fg"
      >
        {t('lesson.accuracy.stop')}
      </button>
    </div>
  );
}

/** Numbers only, to a file on this device, for tuning the thresholds later. */
function savePoints(run: AccuracyRun, reps: RecordedRep[]): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ run, reps })], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `boxing-points-${run}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
