import { useCallback, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { useProfiles } from '../contexts/ProfileContext';
import { LessonCamera } from '../components/Lesson/LessonCamera';
import { MovementDemo } from '../components/Lesson/MovementDemo';
import { canGrade, countVerdict, emptyCount } from '../engine/lesson/accuracy';
import { DAY_ONE_ADULT, DAY_ONE_KIDS, buildTimeline, timelineMinutes } from '../engine/lesson/lessons';
import type { Cue, Segment } from '../engine/lesson/lessons';
import type { LeadSide, Verdict } from '../engine/lesson/moveValidator';
import { MOVEMENTS } from '../engine/lesson/movements';
import { verdictKey } from '../engine/lesson/repCheck';
import { useLessonAudio } from '../hooks/useLessonAudio';
import { useLessonPlayer } from '../hooks/useLessonPlayer';
import { useRepCheck } from '../hooks/useRepCheck';
import { useWakeLock } from '../hooks/useWakeLock';
import { lessonProfile, loadLesson, saveLesson, withLead } from '../services/lessonStore';
import { useCopy } from '../theme/copy';

/** Guided lesson: choose stance and camera, then the clock runs the class. */
export function LessonPage() {
  const { activeProfile } = useProfiles();
  const profileId = activeProfile?.id ?? '';
  const [doc, setDoc] = useState(loadLesson);
  const [camera, setCamera] = useState(true);
  const [started, setStarted] = useState(false);
  const profile = lessonProfile(doc, profileId);
  const kids = activeProfile?.isKid ?? false;
  const segments = useMemo(() => buildTimeline(kids ? DAY_ONE_KIDS : DAY_ONE_ADULT), [kids]);
  const audio = useLessonAudio();

  const chooseLead = (lead: LeadSide) => {
    const next = withLead(doc, profileId, lead);
    setDoc(next);
    saveLesson(next);
  };

  if (!started) {
    return (
      <LessonSetup
        minutes={timelineMinutes(segments)}
        warmedUp={kids}
        lead={profile.lead}
        onLead={chooseLead}
        camera={camera}
        onCamera={setCamera}
        graded={canGrade(profile.personal, doc.shared)}
        onStart={() => {
          audio.unlock();
          setStarted(true);
        }}
      />
    );
  }
  return (
    <LessonClass
      segments={segments}
      lead={profile.lead}
      camera={camera}
      graded={canGrade(profile.personal, doc.shared)}
      audio={audio}
      onLeave={() => setStarted(false)}
    />
  );
}

interface LessonSetupProps {
  minutes: number;
  warmedUp: boolean;
  lead: LeadSide;
  onLead: (lead: LeadSide) => void;
  camera: boolean;
  onCamera: (on: boolean) => void;
  graded: boolean;
  onStart: () => void;
}

function LessonSetup({ minutes, warmedUp, lead, onLead, camera, onCamera, graded, onStart }: LessonSetupProps) {
  const { t } = useCopy();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col gap-6 overflow-y-auto px-6 py-6">
        <header>
          <h1 className="font-display text-display font-bold text-fg">{t('lesson.title')}</h1>
          <p className="mt-2 text-lg text-fg-muted">{t('lesson.intro')}</p>
          <p className="mt-2 font-semibold text-fg">{t('lesson.duration', { minutes })}</p>
          {!warmedUp && <p className="mt-1 text-fg-muted">{t('lesson.introRepeat')}</p>}
        </header>

        <Choice
          label={t('lesson.lead.label')}
          value={lead}
          options={[
            ['left', t('lesson.lead.left')],
            ['right', t('lesson.lead.right')],
          ]}
          onChange={onLead}
        />
        <div>
          <Choice
            label={t('lesson.camera.label')}
            value={camera ? 'on' : 'off'}
            options={[
              ['on', t('lesson.camera.on')],
              ['off', t('lesson.camera.off')],
            ]}
            onChange={(value) => onCamera(value === 'on')}
          />
          {camera && (
            <div className="mt-3 flex flex-col gap-2 text-sm text-fg-muted">
              <p>{t('lesson.camera.place')}</p>
              <p>{t(graded ? 'lesson.accuracy.graded' : 'lesson.accuracy.ungraded')}</p>
              <Link to="/lesson/accuracy" className="inline-flex items-center font-semibold text-accent underline">
                {t('lesson.accuracy.open')}
              </Link>
            </div>
          )}
        </div>
      </div>

      <footer className="border-t border-line bg-surface px-6 py-3">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2">
          <p className="border-l-2 border-primary pl-3 text-sm text-fg">{t('lesson.safety')}</p>
          <button
            type="button"
            onClick={onStart}
            className="tap-training flex items-center justify-center gap-3 rounded-xl bg-primary px-8 font-display text-xl font-bold text-on-primary hover:bg-primary-hover active:bg-primary-pressed"
          >
            <Play size={24} aria-hidden="true" />
            {t('lesson.start')}
          </button>
        </div>
      </footer>
    </div>
  );
}

interface ChoiceProps<T extends string> {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}

function Choice<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label}>
      <p className="font-semibold text-fg">{label}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {options.map(([option, text]) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`rounded-lg border-2 px-3 py-2 font-semibold ${
              value === option ? 'border-accent bg-surface-2 text-fg' : 'border-line bg-surface text-fg-muted'
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

interface LessonClassProps {
  segments: Segment[];
  lead: LeadSide;
  camera: boolean;
  graded: boolean;
  audio: ReturnType<typeof useLessonAudio>;
  onLeave: () => void;
}

function LessonClass({ segments, lead, camera, graded, audio, onLeave }: LessonClassProps) {
  const { t } = useCopy();
  const navigate = useNavigate();
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [count, setCount] = useState(emptyCount);
  const [call, setCall] = useState<string | null>(null);

  const onVerdict = useCallback(
    (result: Verdict) => {
      setVerdict(result);
      setCount((value) => countVerdict(value, result));
      // Doubt is shown, not spoken: a voice repeating it would only distract.
      if (result.kind !== 'unseen') audio.say(verdictKey(result), { cutIn: true });
    },
    [audio]
  );
  const { addSample, expect, cancel } = useRepCheck(lead, onVerdict);

  const onCue = useCallback(
    (cue: Cue, now: number) => {
      if (cue.kind === 'bell') return audio.bell(cue.strikes);
      if (cue.kind === 'say') return audio.say(cue.key);
      audio.say(cue.key, { cutIn: true });
      setCall(cue.key);
      setVerdict(null);
      if (cue.check && camera && graded) expect(cue.check, now);
    },
    [audio, camera, graded, expect]
  );
  const player = useLessonPlayer(segments, onCue);
  const { index, elapsed, playing, finished } = player;
  useWakeLock(!finished);

  const goTo = (target: number) => {
    audio.silence();
    cancel();
    player.goTo(target);
  };
  const togglePlay = () => {
    if (!playing) return player.play();
    audio.silence();
    cancel();
    player.pause();
  };

  // Everything about a rep belongs to its segment.
  const [shownIndex, setShownIndex] = useState(index);
  if (shownIndex !== index) {
    setShownIndex(index);
    setVerdict(null);
    setCount(emptyCount());
    setCall(null);
  }

  if (finished) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
        <h1 className="font-display text-display font-bold text-fg">{t('lesson.done')}</h1>
        <p className="text-xl text-fg-muted">{t('lesson.doneBody')}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => navigate('/')} className="tap-training rounded-xl bg-primary px-8 font-display text-lg font-bold text-on-primary">
            {t('lesson.home')}
          </button>
          <button type="button" onClick={onLeave} className="tap-training rounded-xl border border-line-strong bg-surface-2 px-8 font-display text-lg font-bold text-fg">
            {t('lesson.again')}
          </button>
        </div>
      </div>
    );
  }

  const segment = segments[index];
  const movement = segment.movement && MOVEMENTS[segment.movement];
  const showCamera = camera && segment.check !== undefined;
  // One demo ahead, so the model is loaded when the reps begin.
  const warmCamera = camera && (showCamera || segments[index + 1]?.check !== undefined);

  const demo = segment.kind === 'demo';

  return (
    <div className="fixed inset-0 z-20 flex flex-col bg-bg">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-fg-muted">
            {t('lesson.blockOf', { current: index + 1, total: segments.length })}
          </p>
          <h1 className="font-display text-xl leading-tight font-bold text-fg">{t(segment.titleKey)}</h1>
        </div>
        <p className="num shrink-0 text-hud-value font-bold text-fg" aria-label={t('lesson.left')}>
          {formatClock(segment.durationMs - Math.max(0, elapsed))}
        </p>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-2 overflow-y-auto p-3">
        {!demo && <LessonSign call={call} verdict={verdict} intro={introKey(segment)} fill={!movement} />}
        {showCamera && (
          <p className="text-center text-sm text-fg-muted">
            {graded ? t('lesson.verdict.count', { ...count }) : t('lesson.accuracy.ungraded')}
          </p>
        )}
        {movement && (
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(10rem,1fr)] gap-2">
            {warmCamera && <LessonCamera onSample={addSample} hidden={!showCamera} />}
            <MovementDemo
              key={index}
              movement={movement}
              lead={lead}
              playing={playing}
              compact={!demo}
              besideCamera={showCamera}
            />
          </div>
        )}
      </main>

      <footer className="flex items-center justify-center gap-2 border-t border-line bg-surface px-3 py-2">
        <IconButton label={t('lesson.quit')} onClick={onLeave}>
          <X size={24} aria-hidden="true" />
        </IconButton>
        <IconButton label={t('lesson.previous')} onClick={() => goTo(index - 1)}>
          <SkipBack size={24} aria-hidden="true" />
        </IconButton>
        <button
          type="button"
          onClick={togglePlay}
          className="tap-training flex max-w-60 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-2 font-display text-lg font-bold text-on-primary"
        >
          {playing ? <Pause size={24} aria-hidden="true" /> : <Play size={24} aria-hidden="true" />}
          <span className="max-[360px]:sr-only">{t(playing ? 'lesson.pause' : 'lesson.resume')}</span>
        </button>
        <IconButton label={t('lesson.next')} onClick={() => goTo(index + 1)}>
          <SkipForward size={24} aria-hidden="true" />
        </IconButton>
      </footer>
    </div>
  );
}

interface LessonSignProps {
  call: string | null;
  verdict: Verdict | null;
  intro: string;
  /** Nothing else on screen: take all of it. */
  fill: boolean;
}

/**
 * The one thing to read from 2.5 m away: the call, then its answer. As large
 * as one line allows; longer sentences wrap at a size that still reads. Doubt
 * is quieter, because it asks for nothing urgent.
 */
function LessonSign({ call, verdict, intro, fill }: LessonSignProps) {
  const { t } = useCopy();
  const color = verdict ? VERDICT_COLOR[verdict.kind] : 'text-fg';
  const text = t(verdict ? verdictKey(verdict) : (call ?? intro));
  return (
    <div role="status" className={`flex min-h-28 items-center justify-center text-center ${fill ? 'flex-1' : ''}`}>
      {verdict || call ? (
        <p
          className={`font-display leading-none font-bold ${color} ${verdict?.kind === 'unseen' ? 'text-3xl' : 'text-[clamp(2.75rem,calc(200vw/var(--letters)),6rem)]'}`}
          style={{ '--letters': text.length } as CSSProperties}
        >
          {text}
        </p>
      ) : (
        <p className={`leading-snug text-fg ${fill ? 'text-3xl' : 'text-xl'}`}>{text}</p>
      )}
    </div>
  );
}

const VERDICT_COLOR: Record<Verdict['kind'], string> = {
  ok: 'text-score-good',
  fix: 'text-score-warn',
  unseen: 'text-fg-muted',
};

/** What to read while there is nothing to answer yet. */
function introKey(segment: Segment): string {
  const spoken = segment.cues.find((cue) => cue.kind === 'say');
  return spoken?.key ?? segment.titleKey;
}

function formatClock(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="tap-training flex shrink-0 items-center justify-center rounded-xl border border-line-strong bg-surface-2 text-fg"
    >
      {children}
    </button>
  );
}
