import { useEffect, useState } from 'react';

export interface ThreeEnvironment {
  webglSupported: boolean;
  prefersReducedMotion: boolean;
  lowPower: boolean;
  dpr: number;
  idleReady: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

function detectLowPower(): boolean {
  if (typeof window === 'undefined') return true;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
  const smallScreen = window.innerWidth < 768;
  return cores <= 4 || memory <= 4 || smallScreen;
}

export function useThreeEnvironment(): ThreeEnvironment {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [webglSupported] = useState<boolean>(() => detectWebGL());
  const [lowPower, setLowPower] = useState<boolean>(() => detectLowPower());
  const [idleReady, setIdleReady] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onResize = () => setLowPower(detectLowPower());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !webglSupported) {
      return undefined;
    }
    let cancelled = false;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(
        () => {
          if (!cancelled) setIdleReady(true);
        },
        { timeout: 1200 }
      );
      return () => {
        cancelled = true;
        w.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(() => {
      if (!cancelled) setIdleReady(true);
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [prefersReducedMotion, webglSupported]);

  return {
    webglSupported,
    prefersReducedMotion,
    lowPower,
    dpr: lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
    idleReady,
  };
}
