import { useEffect } from 'react';

type Sentinel = { release: () => Promise<void>; released: boolean };

/** Mantiene la pantalla encendida durante el juego (si el navegador lo permite). */
export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;

    let sentinel: Sentinel | null = null;
    let cancelled = false;

    const request = async () => {
      try {
        const lock = (await (navigator as Navigator & {
          wakeLock: { request: (type: 'screen') => Promise<Sentinel> };
        }).wakeLock.request('screen')) as Sentinel;
        if (cancelled) {
          void lock.release();
          return;
        }
        sentinel = lock;
      } catch {
        /* el navegador lo deniega: no pasa nada */
      }
    };

    void request();

    const onVisible = () => {
      if (document.visibilityState === 'visible' && (!sentinel || sentinel.released)) {
        void request();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      if (sentinel && !sentinel.released) void sentinel.release().catch(() => undefined);
    };
  }, [enabled]);
}
