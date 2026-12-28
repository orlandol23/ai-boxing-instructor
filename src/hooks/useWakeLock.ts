import { useEffect } from 'react';

/** Keeps the screen on while `active`. Browsers without it just dim. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;
    let released = false;
    let lock: WakeLockSentinel | null = null;

    async function request() {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (released) void next.release();
        else lock = next;
      } catch {
        // Low battery or denied: the lesson goes on, the screen may dim.
      }
    }

    // The system drops the lock whenever the app leaves the screen.
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      released = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [active]);
}
