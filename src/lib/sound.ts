import { Platform } from 'react-native';

/**
 * Jemné zvukové signály pro odpočet (generované přes Web Audio, bez zvukových souborů).
 * Na iPhonu musí být zvuk „odemčen“ dotykem uživatele – proto se `unlockAudio()` volá
 * při spuštění pauzy / výdrže.
 */

type AnyWindow = typeof globalThis & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  if (ctx) return ctx;
  const w = window as AnyWindow;
  const AC = w.AudioContext ?? w.webkitAudioContext;
  if (!AC) return null;
  try {
    // iOS 17+: krátké zvuky, které jen ztlumí hudbu na pozadí (nezastaví ji).
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'transient';
  } catch {
    // nepodporováno
  }
  ctx = new AC();
  return ctx;
}

/** Zavolat při dotyku (spuštění časovače), aby iOS zvuk povolil. */
export function unlockAudio() {
  try {
    const c = getContext();
    if (!c) return;
    if (c.state === 'suspended') void c.resume();
    // tichý buffer = odemčení na starších iOS
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  } catch {
    // zvuk není k dispozici
  }
}

function tone(c: AudioContext, freq: number, at: number, dur: number, volume: number) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  // měkký náběh a doznění, ať to „necvaká“
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

/**
 * - `tick`: krátké pípnutí (poslední 3 sekundy)
 * - `end`: dvoutónový zvonek (konec pauzy / výdrže)
 * - `start`: jemný tón na začátku výdrže
 */
export function playSignal(kind: 'tick' | 'end' | 'start') {
  try {
    const c = getContext();
    if (!c) return;
    if (c.state === 'suspended') void c.resume();
    const t = c.currentTime + 0.01;
    if (kind === 'tick') tone(c, 784, t, 0.14, 0.18);
    if (kind === 'start') tone(c, 659, t, 0.25, 0.18);
    if (kind === 'end') {
      tone(c, 880, t, 0.35, 0.22);
      tone(c, 1175, t + 0.18, 0.6, 0.22);
    }
  } catch {
    // zvuk není k dispozici
  }
}

/** Nenechá obrazovku zhasnout (web, kde to prohlížeč podporuje). Vrací funkci pro uvolnění. */
export function keepScreenOn(): () => void {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return () => {};
  type Sentinel = { release: () => Promise<void> };
  const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<Sentinel> } };
  if (!nav.wakeLock) return () => {};
  let sentinel: Sentinel | null = null;
  let active = true;
  const request = () => {
    nav.wakeLock
      ?.request('screen')
      .then((s) => {
        if (active) sentinel = s;
        else void s.release();
      })
      .catch(() => {});
  };
  // po návratu do aplikace se zámek musí vyžádat znovu
  const onVisible = () => {
    if (document.visibilityState === 'visible') request();
  };
  request();
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    active = false;
    document.removeEventListener('visibilitychange', onVisible);
    void sentinel?.release().catch(() => {});
  };
}
