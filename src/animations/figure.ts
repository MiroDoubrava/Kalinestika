/**
 * Jednoduchý 2D model postavy (pohled z boku, obličej doprava).
 *
 * Souřadnice: osa x doprava, osa y DOLŮ, podlaha je na y = FLOOR.
 * Úhly ve stupních: 0 = doprava, 90 = dolů, -90 = nahoru, 180 = doleva.
 *
 * Končetina se zadává buď úhly (`a: [horní část, dolní část]`, absolutně),
 * nebo cílovým bodem (`to: [x, y]`), který dopočítá inverzní kinematika –
 * díky tomu ruce zůstávají na hrazdě a chodidla na zemi.
 */

export type Vec = [number, number];

export type Limb = { a: Vec } | { to: Vec; bend?: 1 | -1 };

export type Pose = {
  /** Poloha kyčle. */
  hip: Vec;
  /** Směr trupu od kyčle k ramenům. */
  torso: number;
  /** Prohnutí páteře (+ = hrbení nahoru vzhledem ke směru trupu, − = prohnutí). */
  spine?: number;
  /** Náklon hlavy vůči trupu. */
  head?: number;
  arm: Limb;
  /** Vzdálenější ruka (kreslí se světleji); výchozí = stejná jako `arm`. */
  arm2?: Limb;
  leg: Limb;
  leg2?: Limb;
  /** Natažení špičky v kotníku (+ = špička od těla / na špičky, − = přitažení k sobě). */
  ankle?: number;
};

export type Prop =
  | { kind: 'bar'; at: Vec; posts?: boolean }
  | { kind: 'wall'; x: number; side?: 'left' | 'right' }
  | { kind: 'box'; x: number; y: number; w: number }
  | { kind: 'chair'; x: number; seatY: number; w: number }
  | { kind: 'handles'; at: Vec }
  /** Míč / válec v průřezu (kruh). */
  | ({ kind: 'ball'; r: number } & Gear)
  /** Polštář, podložka, válec podélně (zaoblený obdélník se středem v bodě). */
  | ({ kind: 'pad'; w: number; h: number } & Gear)
  /** Pilates kruh drženy v ruce (kreslí se před tělem). */
  | { kind: 'ring'; r?: number };

/** Bod těla, ke kterému lze pomůcku „přichytit“ (pohybuje se s ním). */
export type Anchor = 'hand' | 'knee' | 'knee2' | 'ankle' | 'hip' | 'head' | 'shin' | 'shoulder';
export type GearTone = 'roller' | 'gym' | 'red' | 'pink' | 'step';
type Gear = {
  tone: GearTone;
  /** Pevná poloha středu… */
  at?: Vec;
  /** …nebo bod těla, za kterým se pomůcka pohybuje. */
  attach?: Anchor;
  offset?: Vec;
  /** Pevná výška středu (pomůcka se valí po zemi a jen sleduje x). */
  lockY?: number;
};

export const GEAR_COLORS: Record<GearTone, string> = {
  roller: '#8C9BDB',
  gym: '#AEB4BE',
  red: '#C9553F',
  pink: '#E69AB4',
  step: '#7F8C9C',
};

export type Animation = {
  frames: Pose[];
  /** Délky přechodů mezi snímky tam (ms). */
  durations?: number[];
  /** Délky přechodů zpět (ms) pro jednotlivé úseky, výchozí = `durations`. */
  back?: number[];
  /** Pauza na začátku a na konci cyklu (ms). */
  hold?: [number, number];
  props?: Prop[];
  floor?: boolean;
  viewBox?: [number, number, number, number];
};

export const FLOOR = 140;
export const DEFAULT_VIEWBOX: [number, number, number, number] = [0, -55, 220, 205];

export const LEN = { torso: 48, neck: 15, headR: 9, upperArm: 26, foreArm: 24, thigh: 34, shin: 34, foot: 11 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const dir = (a: number): Vec => [Math.cos(rad(a)), Math.sin(rad(a))];
const add = (p: Vec, a: number, len: number): Vec => {
  const [dx, dy] = dir(a);
  return [p[0] + dx * len, p[1] + dy * len];
};

/** Dvoučlánková inverzní kinematika. Vrací [kloub, konec]. */
function solveLimb(base: Vec, limb: Limb, l1: number, l2: number, defaultBend: 1 | -1): [Vec, Vec] {
  if ('a' in limb) {
    const mid = add(base, limb.a[0], l1);
    return [mid, add(mid, limb.a[1], l2)];
  }
  const dx = limb.to[0] - base[0];
  const dy = limb.to[1] - base[1];
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
  const theta = deg(Math.atan2(dy, dx));
  const alpha = deg(Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const mid = add(base, theta + (limb.bend ?? defaultBend) * alpha, l1);
  return [mid, add(base, theta, d)];
}

export type Skeleton = {
  hip: Vec;
  shoulder: Vec;
  spineCtrl: Vec;
  head: Vec;
  arm: [Vec, Vec];
  arm2: [Vec, Vec];
  leg: [Vec, Vec];
  leg2: [Vec, Vec];
  foot: Vec;
  foot2: Vec;
};

/** Špička chodidla: kolmo na holeň (směrem dopředu), pootočená o úhel v kotníku. */
function footTip(leg: [Vec, Vec], ankle: number): Vec {
  const shin = deg(Math.atan2(leg[1][1] - leg[0][1], leg[1][0] - leg[0][0]));
  return add(leg[1], shin - 90 + ankle, LEN.foot);
}

export function solve(p: Pose): Skeleton {
  const shoulder = add(p.hip, p.torso, LEN.torso);
  const mid: Vec = [(p.hip[0] + shoulder[0]) / 2, (p.hip[1] + shoulder[1]) / 2];
  const spineCtrl = add(mid, p.torso - 90, p.spine ?? 0);
  const leg = solveLimb(p.hip, p.leg, LEN.thigh, LEN.shin, -1);
  const leg2 = solveLimb(p.hip, p.leg2 ?? p.leg, LEN.thigh, LEN.shin, -1);
  return {
    hip: p.hip,
    shoulder,
    spineCtrl,
    head: add(shoulder, p.torso + (p.head ?? 0), LEN.neck),
    arm: solveLimb(shoulder, p.arm, LEN.upperArm, LEN.foreArm, 1),
    arm2: solveLimb(shoulder, p.arm2 ?? p.arm, LEN.upperArm, LEN.foreArm, 1),
    leg,
    leg2,
    foot: footTip(leg, p.ankle ?? 0),
    foot2: footTip(leg2, p.ankle ?? 0),
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function lerpLimb(a: Limb, b: Limb, t: number): Limb {
  if ('a' in a && 'a' in b) return { a: lerpV(a.a, b.a, t) };
  if ('to' in a && 'to' in b) return { to: lerpV(a.to, b.to, t), bend: a.bend };
  return t < 0.5 ? a : b;
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    hip: lerpV(a.hip, b.hip, t),
    torso: lerp(a.torso, b.torso, t),
    spine: lerp(a.spine ?? 0, b.spine ?? 0, t),
    head: lerp(a.head ?? 0, b.head ?? 0, t),
    arm: lerpLimb(a.arm, b.arm, t),
    arm2: lerpLimb(a.arm2 ?? a.arm, b.arm2 ?? b.arm, t),
    leg: lerpLimb(a.leg, b.leg, t),
    leg2: lerpLimb(a.leg2 ?? a.leg, b.leg2 ?? b.leg, t),
    ankle: lerp(a.ankle ?? 0, b.ankle ?? 0, t),
  };
}

const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

/** Snímky a časování; jeden snímek (výdrž) dostane jemné „dýchání“. */
export function normalize(anim: Animation) {
  let frames = anim.frames;
  let durations = anim.durations;
  if (frames.length === 1) {
    const f = frames[0];
    frames = [f, { ...f, hip: [f.hip[0], f.hip[1] - 1.5], torso: f.torso + 1 }];
    durations = durations ?? [1600];
  }
  durations = durations ?? frames.slice(1).map(() => 900);
  const back = anim.back ?? durations;
  const hold = anim.hold ?? [400, 400];
  return { frames, durations, back, hold };
}

export function cycleLength(anim: Animation): number {
  const n = normalize(anim);
  return n.hold[0] + n.hold[1] + n.durations.reduce((a, b) => a + b, 0) + n.back.reduce((a, b) => a + b, 0);
}

/** Póza v čase `ms` (cyklus tam a zpět). */
export function poseAt(anim: Animation, ms: number): Pose {
  const { frames, durations, back, hold } = normalize(anim);
  let t = ms % cycleLength(anim);
  if (t < hold[0]) return frames[0];
  t -= hold[0];
  for (let i = 0; i < durations.length; i++) {
    if (t < durations[i]) return lerpPose(frames[i], frames[i + 1], ease(t / durations[i]));
    t -= durations[i];
  }
  if (t < hold[1]) return frames[frames.length - 1];
  t -= hold[1];
  for (let i = back.length - 1; i >= 0; i--) {
    const d = back[i];
    if (t < d) return lerpPose(frames[i + 1], frames[i], ease(t / d));
    t -= d;
  }
  return frames[0];
}

const mid2 = (a: Vec, b: Vec): Vec => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

function anchorPoint(s: Skeleton, a: Anchor): Vec {
  switch (a) {
    case 'hand':
      return s.arm[1];
    case 'knee':
      return s.leg[0];
    case 'knee2':
      return s.leg2[0];
    case 'ankle':
      return s.leg[1];
    case 'hip':
      return s.hip;
    case 'head':
      return s.head;
    case 'shin':
      return mid2(s.leg[0], s.leg[1]);
    case 'shoulder':
      return s.shoulder;
  }
}

/** Střed pomůcky (míč / podložka) pro danou pózu. */
export function gearCenter(p: Gear, s: Skeleton): Vec {
  const base = p.at ?? (p.attach ? anchorPoint(s, p.attach) : [0, 0]);
  const c: Vec = [base[0] + (p.offset?.[0] ?? 0), base[1] + (p.offset?.[1] ?? 0)];
  if (p.lockY !== undefined) c[1] = p.lockY;
  return c;
}

/** Pilates kruh: ruka drží jeho okraj, kruh pokračuje ve směru předloktí. */
export function ringCenter(s: Skeleton, r = 12): Vec {
  const [elbow, hand] = s.arm;
  const d = Math.hypot(hand[0] - elbow[0], hand[1] - elbow[1]) || 1;
  return [hand[0] + ((hand[0] - elbow[0]) / d) * r, hand[1] + ((hand[1] - elbow[1]) / d) * r];
}
