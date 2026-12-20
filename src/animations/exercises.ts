import type { Animation, Limb, Pose, Prop, Vec } from './figure';

/**
 * Animace cviků. Každý cvik má 1–4 klíčové pózy, mezi kterými se plynule přechází.
 * Souřadnice a úhly viz `figure.ts` (y roste dolů, podlaha y = 140).
 */

// ---------- pomocné konstanty ----------
const BAR: Vec = [110, -32];
const barProp: Prop = { kind: 'bar', at: BAR };
const DOWN: Vec = [90, 90];
const to = (x: number, y: number) => ({ to: [x, y] as Vec });
const a = (u: number, l: number) => ({ a: [u, l] as Vec });

/** Paže zkřížené na hrudi (relativně k trupu). */
const crossed = (torso: number) => a(torso + 160, torso + 20);

// ---------- tlakové ----------
const pushup = (hand: number, arm2?: Pose['arm2']): Animation => ({
  frames: [
    { hip: [96.9, 111.9], torso: -24.4, arm: to(hand, 140), arm2, leg: to(35, 140), ankle: 107 },
    { hip: [102, 128.2], torso: -10, arm: to(hand, 140), arm2, leg: to(35, 140), ankle: 107 },
  ],
});

// ---------- tahové ----------
const hang = (x = 111): Pose => ({
  hip: [x, 66],
  torso: -91,
  arm: to(BAR[0], BAR[1]),
  arm2: to(BAR[0] - 4, BAR[1]),
  leg: a(100, 135),
  leg2: a(97, 128),
});
const pullTop: Pose = {
  hip: [104, 22],
  torso: -92,
  arm: to(BAR[0], BAR[1]),
  arm2: to(BAR[0] - 4, BAR[1]),
  leg: a(100, 135),
  leg2: a(97, 128),
};

// ---------- front lever (hrazda víc vpravo, tělo se natáčí doleva) ----------
const FL_BAR: Vec = [150, -32];
const flHang: Pose = {
  hip: [151, 66],
  torso: -91,
  arm: to(FL_BAR[0], FL_BAR[1]),
  leg: a(95, 100),
};
const lever = (leg: Vec, leg2?: Vec): Animation => ({
  props: [{ kind: 'bar', at: FL_BAR }],
  frames: [flHang, { hip: [102, 18], torso: 0, arm: to(FL_BAR[0], FL_BAR[1]), leg: { a: leg }, leg2: leg2 && { a: leg2 }, ankle: 90 }],
  durations: [1400],
  hold: [500, 2000],
});

// ---------- vleže na zádech (hlava vlevo) ----------
// ruce objímají koleno přitažené k hrudi / leží podél těla (obojí IK, aby přechod byl plynulý)
const HUG: Limb = { to: [84, 103], bend: -1 };
const ALONG: Limb = { to: [99.8, 132], bend: -1 };
const lying = (extra: Partial<Pose>): Pose => ({
  hip: [98, 131],
  torso: 180,
  arm: a(2, 0),
  leg: to(135, 140),
  ...extra,
});

// ---------- na všech čtyřech ----------
const allFours = (extra: Partial<Pose>): Pose => ({
  hip: [80, 106],
  torso: -19.6,
  arm: to(127, 140),
  leg: a(90, 180),
  ankle: 90,
  ...extra,
});

export const ANIMATIONS: Record<string, Animation> = {
  // ===== TLAK =====
  'wall-pushup': {
    props: [{ kind: 'wall', x: 150 }],
    frames: [
      { hip: [85.5, 77], torso: -68, arm: to(150, 38), leg: to(60, 140), leg2: to(64, 140), ankle: -22 },
      { hip: [94, 81], torso: -60, arm: to(150, 38), leg: to(60, 140), leg2: to(64, 140), ankle: -22 },
    ],
  },
  'incline-pushup': {
    props: [{ kind: 'box', x: 145, y: 105, w: 60 }],
    frames: [
      { hip: [104.5, 93.4], torso: -43.3, arm: to(160, 105), leg: to(55, 140), ankle: 133 },
      { hip: [113.9, 106], torso: -30, arm: to(160, 105), leg: to(55, 140), ankle: 133 },
    ],
  },
  pushup: pushup(145),
  'diamond-pushup': pushup(149),
  'archer-pushup': pushup(140, to(195, 140)),
  'one-arm-pushup': pushup(147, a(165, 165)),
  'pike-pushup': {
    frames: [
      { hip: [102, 78], torso: 35, arm: to(160, 140), leg: to(70, 140), ankle: -25 },
      { hip: [112, 80], torso: 55, arm: to(160, 140), leg: to(70, 140), ankle: -25 },
    ],
  },
  'wall-hspu': {
    props: [{ kind: 'wall', x: 133 }],
    frames: [
      { hip: [122, 44], torso: 90, arm: to(122, 140), leg: a(-84, -84), leg2: a(-80, -80), ankle: 90 },
      { hip: [122, 67], torso: 90, arm: to(122, 140), leg: a(-84, -84), leg2: a(-80, -80), ankle: 90 },
    ],
    durations: [1100],
  },
  'bench-dip': {
    props: [{ kind: 'box', x: 25, y: 100, w: 55 }],
    frames: [
      { hip: [80.3, 100], torso: -88, arm: to(78, 100), leg: to(130, 140) },
      { hip: [84, 128], torso: -89, arm: to(78, 100), leg: to(130, 140) },
    ],
  },
  dip: {
    props: [{ kind: 'bar', at: [110, 65], posts: true }],
    frames: [
      { hip: [99.7, 64.3], torso: -80, arm: to(110, 65), leg: a(105, 165) },
      { hip: [97.6, 88.1], torso: -70, arm: to(110, 65), leg: a(105, 165) },
    ],
  },

  // ===== TAH =====
  'scapular-pull': {
    props: [barProp],
    frames: [hang(), { ...hang(), hip: [111, 63] }],
    durations: [700],
    hold: [400, 600],
  },
  'australian-row': {
    props: [{ kind: 'bar', at: [120, 85], posts: true }],
    frames: [
      { hip: [79.8, 135.4], torso: -3.9, arm: to(120, 85), leg: to(12, 140), ankle: 180 },
      { hip: [75.9, 116.7], torso: -20, arm: { to: [120, 85], bend: -1 }, leg: to(12, 140), ankle: 180 },
    ],
  },
  'negative-pullup': {
    props: [barProp],
    frames: [pullTop, hang()],
    durations: [2600],
    back: [600],
    hold: [500, 500],
  },
  pullup: { props: [barProp], frames: [hang(), pullTop], durations: [900] },
  chinup: { props: [barProp], frames: [hang(), pullTop], durations: [900] },
  'explosive-pullup': {
    props: [barProp],
    frames: [hang(), { ...pullTop, hip: [102, 12], torso: -95 }],
    durations: [380],
    back: [1100],
  },
  'muscle-up': {
    viewBox: [0, -110, 220, 260],
    props: [barProp],
    frames: [
      hang(),
      { ...hang(), hip: [108.3, 25.3], torso: -100, leg: a(80, 120), leg2: a(78, 115) },
      { ...hang(), hip: [92, -3.4], torso: -60, leg: a(100, 120), leg2: a(98, 115) },
      { ...hang(), hip: [116.2, -32.2], torso: -95, leg: a(95, 100), leg2: a(93, 98) },
    ],
    durations: [500, 450, 600],
    back: [900, 700, 700],
    hold: [400, 700],
  },
  'dead-hang': { props: [barProp], frames: [{ ...hang(), leg: a(95, 100), leg2: a(93, 98) }] },

  // ===== NOHY =====
  squat: {
    frames: [
      { hip: [106, 72], torso: -90, arm: a(...DOWN), leg: to(110, 140) },
      { hip: [85, 112], torso: -55, arm: a(-5, -5), leg: to(110, 140) },
    ],
    durations: [1000],
  },
  'sit-to-stand': {
    props: [{ kind: 'chair', x: 55, seatY: 104, w: 40 }],
    frames: [
      { hip: [80, 100], torso: -85, arm: crossed(-85), leg: to(125, 140) },
      { hip: [92, 96], torso: -45, arm: crossed(-45), leg: to(125, 140) },
      { hip: [121, 72], torso: -90, arm: crossed(-90), leg: to(125, 140) },
    ],
    durations: [700, 800],
    back: [700, 1400],
  },
  'wall-sit': {
    props: [{ kind: 'wall', x: 40, side: 'left' }],
    frames: [{ hip: [52, 105], torso: -90, arm: a(...DOWN), leg: a(0, 90) }],
  },
  'step-up': {
    props: [{ kind: 'box', x: 105, y: 108, w: 55 }],
    frames: [
      { hip: [80, 72], torso: -90, arm: a(...DOWN), leg: to(82, 140), leg2: to(78, 140) },
      { hip: [98, 84], torso: -80, arm: a(...DOWN), leg: to(118, 108), leg2: to(80, 140) },
      { hip: [122, 40], torso: -90, arm: a(...DOWN), leg: to(118, 108), leg2: to(126, 108) },
    ],
    durations: [700, 900],
  },
  'split-squat': {
    props: [{ kind: 'box', x: 20, y: 103, w: 42 }],
    frames: [
      { hip: [102, 76], torso: -82, arm: a(...DOWN), leg: to(130, 140), leg2: to(55, 103) },
      { hip: [95, 105], torso: -78, arm: a(...DOWN), leg: to(130, 140), leg2: to(55, 103) },
    ],
    durations: [1000],
  },
  'shrimp-squat': {
    frames: [
      { hip: [106, 74], torso: -85, arm: a(30, 30), leg: to(110, 140), leg2: a(100, 190) },
      { hip: [90, 112], torso: -55, arm: a(-10, -10), leg: to(110, 140), leg2: a(120, 190) },
    ],
    durations: [1200],
  },
  'pistol-squat': {
    frames: [
      { hip: [107, 72], torso: -90, arm: a(60, 60), leg: to(110, 140), leg2: a(75, 75) },
      { hip: [98, 122], torso: -60, arm: a(-10, -10), leg: to(110, 140), leg2: a(-5, -5) },
    ],
    durations: [1300],
  },
  'glute-bridge': {
    frames: [lying({}), lying({ hip: [88, 106], torso: 147 })],
    hold: [300, 700],
  },
  'calf-raise': {
    props: [{ kind: 'box', x: 90, y: 112, w: 60 }],
    frames: [
      { hip: [106, 44], torso: -90, arm: a(...DOWN), leg: to(104, 112) },
      { hip: [106, 36], torso: -90, arm: a(...DOWN), leg: to(104, 104), ankle: 47 },
    ],
    durations: [600],
    hold: [300, 600],
  },
  'calf-raise-heel-drop': {
    props: [{ kind: 'chair', x: 140, seatY: 104, w: 40 }],
    frames: [
      { hip: [106, 72], torso: -90, arm: a(20, 40), leg: to(104, 140) },
      { hip: [106, 64], torso: -90, arm: a(25, 40), leg: to(104, 132), ankle: 47 },
    ],
    durations: [700],
    back: [180],
    hold: [500, 300],
  },

  // ===== STŘED TĚLA =====
  plank: {
    frames: [{ hip: [84.2, 124.6], torso: -13, arm: a(90, 0), leg: to(18, 140), ankle: 103 }],
  },
  'side-plank': {
    frames: [
      { hip: [84.2, 124.6], torso: -13, arm: a(90, 0), arm2: a(-90, -90), leg: to(18, 140), ankle: 103 },
      { hip: [84, 132], torso: -21, arm: a(90, 0), arm2: a(-90, -90), leg: to(18, 140), ankle: 103 },
    ],
    durations: [1300],
    hold: [1500, 300],
  },
  'reverse-crunch': {
    frames: [
      lying({ leg: a(-80, 10) }),
      lying({ hip: [92, 120], torso: 165, leg: a(-120, -10) }),
    ],
    durations: [800],
    back: [1200],
  },
  'hollow-hold': {
    frames: [{ hip: [100, 132], torso: 195, arm: a(192, 192), leg: a(-12, -12), ankle: 90 }],
  },
  'dead-bug': {
    frames: [
      lying({ arm: a(-90, -90), arm2: a(-90, -90), leg: a(-90, 0), leg2: a(-90, 0) }),
      lying({ arm: a(-90, -90), arm2: a(-170, -170), leg: a(-10, -10), leg2: a(-90, 0) }),
    ],
    durations: [1100],
    hold: [400, 600],
  },
  'hanging-knee-raise': {
    props: [barProp],
    frames: [
      { ...hang(), leg: a(100, 110), leg2: a(97, 106) },
      { ...hang(), hip: [113, 64], torso: -96, leg: a(-5, 85), leg2: a(-8, 82) },
    ],
    durations: [900],
    back: [1200],
  },
  'hanging-leg-raise': {
    props: [barProp],
    frames: [
      { ...hang(), leg: a(95, 95), leg2: a(93, 93) },
      { ...hang(), hip: [116, 62], torso: -100, leg: a(-2, -2), leg2: a(-5, -5) },
    ],
    durations: [1000],
    back: [1300],
  },
  'tuck-l-sit': {
    props: [{ kind: 'handles', at: [110, 118] }],
    frames: [{ hip: [104, 116], torso: -82.5, arm: to(110, 118), leg: a(-20, 110) }],
  },
  'l-sit': {
    props: [{ kind: 'handles', at: [110, 118] }],
    frames: [{ hip: [104, 116], torso: -82.5, arm: to(110, 118), leg: a(0, 0), leg2: a(2, 2), ankle: 90 }],
  },

  // ===== ROVNOVÁHA A MOBILITA =====
  'single-leg-stand': {
    frames: [
      { hip: [107, 72], torso: -89, arm: a(70, 70), arm2: a(110, 110), leg: to(110, 140), leg2: a(45, 110) },
      { hip: [109, 72], torso: -91, arm: a(65, 65), arm2: a(115, 115), leg: to(110, 140), leg2: a(47, 108) },
    ],
    durations: [1400],
  },
  'tandem-walk': {
    frames: [
      { hip: [92, 72], torso: -90, arm: a(30, 30), arm2: a(150, 150), leg: to(100, 140), leg2: to(82, 140) },
      { hip: [100, 70], torso: -90, arm: a(30, 30), arm2: a(150, 150), leg: to(100, 140), leg2: to(100, 130) },
      { hip: [108, 72], torso: -90, arm: a(30, 30), arm2: a(150, 150), leg: to(100, 140), leg2: to(118, 140) },
    ],
    durations: [600, 600],
  },
  'bird-dog': {
    frames: [
      allFours({ arm2: a(89, 89), leg2: a(90, 180) }),
      allFours({ arm2: a(-12, -12), leg: a(176, 176), leg2: a(90, 180) }),
    ],
    durations: [1000],
    hold: [400, 1000],
  },
  'cat-cow': {
    frames: [allFours({ spine: 12, head: 50 }), allFours({ spine: -10, head: -30 })],
    durations: [1500],
  },
  'thoracic-rotation': {
    floor: false,
    frames: [
      { hip: [120, 95], torso: 180, arm: a(-90, -90), arm2: a(-90, -90), leg: a(-90, 0) },
      { hip: [120, 95], torso: 180, arm: a(-90, -90), arm2: a(-270, -270), leg: a(-90, 0) },
    ],
    durations: [1600],
    hold: [400, 800],
  },

  // ===== LYMFA =====
  'diaphragm-breathing': {
    frames: [
      lying({ arm: a(-20, 10) }),
      lying({ arm: a(-26, 6), spine: -7 }),
    ],
    durations: [2600],
    back: [3200],
    hold: [400, 600],
  },
  'ankle-pumps': {
    frames: [
      lying({ leg: a(-4, -4), leg2: a(-2, -2), ankle: -25 }),
      lying({ leg: a(-4, -4), leg2: a(-2, -2), ankle: 45 }),
    ],
    durations: [600],
    hold: [150, 150],
  },
  'heel-bounce': {
    frames: [
      { hip: [106, 72], torso: -90, arm: a(...DOWN), leg: to(104, 140) },
      { hip: [106, 65], torso: -90, arm: a(...DOWN), leg: to(104, 133), ankle: 40 },
    ],
    durations: [250],
    back: [220],
    hold: [60, 60],
  },
  'march-in-place': {
    frames: [
      { hip: [110, 72], torso: -90, arm: a(125, 115), arm2: a(55, 65), leg: a(5, 95), leg2: a(90, 90) },
      { hip: [110, 72], torso: -90, arm: a(...DOWN), leg: a(90, 90) },
      { hip: [110, 72], torso: -90, arm: a(55, 65), arm2: a(125, 115), leg: a(90, 90), leg2: a(5, 95) },
    ],
    durations: [450, 450],
    hold: [150, 150],
  },
  'arm-circles': {
    frames: [
      { hip: [108, 72], torso: -90, arm: a(...DOWN), leg: to(110, 140) },
      { hip: [108, 72], torso: -90, arm: a(0, 0), leg: to(110, 140) },
      { hip: [108, 72], torso: -90, arm: a(-90, -90), leg: to(110, 140) },
      { hip: [108, 72], torso: -90, arm: a(-180, -180), leg: to(110, 140) },
      { hip: [108, 72], torso: -90, arm: a(-270, -270), leg: to(110, 140) },
    ],
    durations: [450, 450, 450, 450],
    hold: [300, 300],
  },
  'legs-up-wall': {
    props: [{ kind: 'wall', x: 142 }],
    frames: [
      { hip: [138, 131], torso: 180, arm: a(178, 178), leg: a(-90, -90), leg2: a(-92, -92) },
      { hip: [138, 131], torso: 180, arm: a(178, 178), leg: a(-90, -90), leg2: a(-92, -92), ankle: 35 },
    ],
    durations: [1200],
    hold: [1500, 600],
  },

  'overhead-reach': {
    frames: [
      { hip: [108, 72], torso: -90, arm: a(...DOWN), leg: to(110, 140) },
      { hip: [108, 66.5], torso: -92, head: -12, arm: a(-95, -95), leg: to(110, 134.5), ankle: 30 },
    ],
    durations: [1800],
    back: [2200],
    hold: [400, 500],
  },
  'pump-squat': {
    frames: [
      { hip: [106, 72], torso: -90, arm: a(...DOWN), leg: to(110, 140) },
      { hip: [97, 94], torso: -72, arm: a(-8, -8), leg: to(110, 140) },
    ],
    durations: [600],
    back: [600],
    hold: [100, 100],
  },
  'leg-swings': {
    frames: [
      { hip: [110, 72], torso: -90, arm: a(60, 60), arm2: a(120, 120), leg: a(55, 60), leg2: to(110, 140) },
      { hip: [110, 72], torso: -90, arm: a(60, 60), arm2: a(120, 120), leg: a(128, 120), leg2: to(110, 140) },
    ],
    durations: [700],
    hold: [80, 80],
  },
  'knee-to-chest': {
    frames: [
      lying({ leg: a(-125, 10), leg2: a(-2, -2), arm: HUG, arm2: HUG }),
      lying({ leg: a(-3, -3), leg2: a(-2, -2), arm: ALONG, arm2: ALONG }),
      lying({ leg: a(-3, -3), leg2: a(-125, 10), arm: HUG, arm2: HUG }),
    ],
    durations: [900, 900],
    hold: [500, 500],
  },
  'bicycle-legs': {
    frames: [
      lying({ leg: a(-115, 15), leg2: a(-35, -35) }),
      lying({ leg: a(-70, -50), leg2: a(-80, 30) }),
      lying({ leg: a(-35, -35), leg2: a(-115, 15) }),
    ],
    durations: [450, 450],
    hold: [50, 50],
  },
  'lying-arm-raise': {
    frames: [
      lying({ arm: a(2, 0) }),
      lying({ arm: a(-90, -90) }),
      lying({ arm: a(-178, -178) }),
    ],
    durations: [1000, 1000],
    hold: [400, 600],
  },

  // ===== DOVEDNOSTI =====
  'crow-pose': {
    frames: [
      { hip: [98, 98], torso: 18, arm: to(130, 140), leg: a(30, 150) },
      { hip: [101, 95], torso: 22, arm: to(130, 140), leg: a(30, 150) },
    ],
    durations: [1500],
  },
  'planche-lean': {
    frames: [
      { hip: [82.5, 113.2], torso: -23.2, arm: to(125, 140), leg: to(20, 140), ankle: 113 },
      { hip: [95, 114.3], torso: -22.2, arm: to(125, 140), leg: to(32, 140), ankle: 113 },
    ],
    durations: [1200],
    hold: [400, 1500],
  },
  'tuck-planche': {
    frames: [
      { hip: [72, 100], torso: -6, arm: to(112, 140), leg: a(50, 175) },
      { hip: [72, 97], torso: -4, arm: to(112, 140), leg: a(50, 175) },
    ],
    durations: [1500],
  },
  'straddle-planche': {
    frames: [{ hip: [72, 98], torso: -5, arm: to(112, 140), leg: a(178, 178), leg2: a(172, 172), ankle: 90 }],
  },
  'tuck-front-lever': lever([-30, 160]),
  'adv-tuck-front-lever': lever([-90, 180]),
  'front-lever': lever([180, 180], [178, 178]),
  'wall-handstand': {
    props: [{ kind: 'wall', x: 152 }],
    frames: [{ hip: [138, 44], torso: 99.5, arm: to(128, 140), leg: a(-80, -80), leg2: a(-82, -82), ankle: 90 }],
  },
  'freestanding-handstand': {
    frames: [
      { hip: [109, 44], torso: 88, arm: to(110, 140), leg: a(-92, -92), leg2: a(-90, -90), ankle: 90 },
      { hip: [111, 44], torso: 92, arm: to(110, 140), leg: a(-88, -88), leg2: a(-86, -86), ankle: 90 },
    ],
    durations: [1300],
  },
};

export function getAnimation(exerciseId: string): Animation | undefined {
  return ANIMATIONS[exerciseId];
}
