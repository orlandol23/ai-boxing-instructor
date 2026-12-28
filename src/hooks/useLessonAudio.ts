import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

export interface LessonAudio {
  /** Call from a tap: browsers only allow sound after one. */
  unlock: () => void;
  /** Explanations queue up; calls and corrections cut in. */
  say: (key: string, options?: { cutIn?: boolean }) => void;
  bell: (strikes: number) => void;
  silence: () => void;
}

/** The lesson's voice and bell, both made on the device and offline. */
export function useLessonAudio(): LessonAudio {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const contextRef = useRef<AudioContext | null>(null);

  const silence = useCallback(() => {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  }, []);

  const unlock = useCallback(() => {
    // iOS only speaks later on if the first utterance came from the tap.
    if (typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined') {
      speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    }
    if (typeof AudioContext === 'undefined') return;
    contextRef.current ??= new AudioContext();
    void contextRef.current.resume();
  }, []);

  const say = useCallback(
    (key: string, { cutIn = false } = {}) => {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
        return;
      }
      if (cutIn) speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(t(key));
      utterance.lang = language;
      speechSynthesis.speak(utterance);
    },
    [t, language]
  );

  const bell = useCallback((strikes: number) => {
    const context = contextRef.current;
    if (!context) return;
    for (let i = 0; i < strikes; i++) strike(context, context.currentTime + i * 0.35);
  }, []);

  useEffect(
    () => () => {
      silence();
      void contextRef.current?.close();
      contextRef.current = null;
    },
    [silence]
  );

  return useMemo(() => ({ unlock, say, bell, silence }), [unlock, say, bell, silence]);
}

/** One bell strike: a few inharmonic partials with a fast attack. */
function strike(context: AudioContext, at: number): void {
  const partials: [frequency: number, volume: number][] = [
    [880, 0.3],
    [1320, 0.16],
    [2217, 0.08],
  ];
  for (const [frequency, volume] of partials) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.2);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + 1.2);
  }
}
