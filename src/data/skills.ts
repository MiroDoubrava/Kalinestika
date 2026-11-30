import type { Skill } from './types';

export const SKILLS: Skill[] = [
  {
    id: 'pullup',
    name: 'První shyb',
    description: 'Od lopatkových přítahů až k čistým shybům nadhmatem.',
    steps: [
      { exerciseId: 'scapular-pull', goal: { sets: 3, value: 10 } },
      { exerciseId: 'australian-row', goal: { sets: 3, value: 12 } },
      { exerciseId: 'negative-pullup', goal: { sets: 3, value: 5 } },
      { exerciseId: 'chinup', goal: { sets: 3, value: 5 } },
      { exerciseId: 'pullup', goal: { sets: 3, value: 8 } },
    ],
  },
  {
    id: 'muscle-up',
    name: 'Muscle-up',
    description: 'Výbušná síla v tahu a přechod přes hrazdu.',
    audience: ['general'],
    steps: [
      { exerciseId: 'pullup', goal: { sets: 3, value: 10 } },
      { exerciseId: 'dip', goal: { sets: 3, value: 12 } },
      { exerciseId: 'explosive-pullup', goal: { sets: 3, value: 5 } },
      { exerciseId: 'muscle-up', goal: { sets: 3, value: 3 } },
    ],
  },
  {
    id: 'one-arm-pushup',
    name: 'Klik na jedné ruce',
    description: 'Postupné zvyšování zátěže na jednu ruku.',
    audience: ['general'],
    steps: [
      { exerciseId: 'incline-pushup', goal: { sets: 3, value: 15 } },
      { exerciseId: 'pushup', goal: { sets: 3, value: 20 } },
      { exerciseId: 'diamond-pushup', goal: { sets: 3, value: 12 } },
      { exerciseId: 'archer-pushup', goal: { sets: 3, value: 8 } },
      { exerciseId: 'one-arm-pushup', goal: { sets: 3, value: 3 } },
    ],
  },
  {
    id: 'handstand',
    name: 'Stojka',
    description: 'Síla ramen a rovnováha až k volné stojce a klikům ve stojce.',
    audience: ['general'],
    steps: [
      { exerciseId: 'pike-pushup', goal: { sets: 3, value: 10 } },
      { exerciseId: 'wall-handstand', goal: { sets: 3, value: 45 } },
      { exerciseId: 'freestanding-handstand', goal: { sets: 3, value: 15 } },
      { exerciseId: 'wall-hspu', goal: { sets: 3, value: 5 } },
    ],
  },
  {
    id: 'front-lever',
    name: 'Front lever',
    description: 'Statická síla zad a středu těla ve visu.',
    audience: ['general'],
    steps: [
      { exerciseId: 'hanging-leg-raise', goal: { sets: 3, value: 10 } },
      { exerciseId: 'tuck-front-lever', goal: { sets: 3, value: 15 } },
      { exerciseId: 'adv-tuck-front-lever', goal: { sets: 3, value: 10 } },
      { exerciseId: 'front-lever', goal: { sets: 3, value: 5 } },
    ],
  },
  {
    id: 'planche',
    name: 'Planche',
    description: 'Nejnáročnější tlaková statika. Trpělivost a zdravá zápěstí.',
    audience: ['general'],
    steps: [
      { exerciseId: 'crow-pose', goal: { sets: 3, value: 30 } },
      { exerciseId: 'planche-lean', goal: { sets: 3, value: 30 } },
      { exerciseId: 'tuck-planche', goal: { sets: 3, value: 15 } },
      { exerciseId: 'straddle-planche', goal: { sets: 3, value: 5 } },
    ],
  },
  {
    id: 'l-sit',
    name: 'L-sed',
    description: 'Síla břicha a flexorů kyčle ve vzporu.',
    audience: ['general'],
    steps: [
      { exerciseId: 'hollow-hold', goal: { sets: 3, value: 45 } },
      { exerciseId: 'tuck-l-sit', goal: { sets: 3, value: 20 } },
      { exerciseId: 'l-sit', goal: { sets: 3, value: 15 } },
    ],
  },
  {
    id: 'pistol',
    name: 'Pistolový dřep',
    description: 'Síla a rovnováha nohou na jedné noze.',
    audience: ['general'],
    steps: [
      { exerciseId: 'squat', goal: { sets: 3, value: 25 } },
      { exerciseId: 'split-squat', goal: { sets: 3, value: 12 } },
      { exerciseId: 'shrimp-squat', goal: { sets: 3, value: 6 } },
      { exerciseId: 'pistol-squat', goal: { sets: 3, value: 5 } },
    ],
  },
  {
    id: 'strong-legs',
    name: 'Silné nohy',
    description: 'Od vstávání ze židle k bulharskému dřepu. Základ samostatnosti a hustoty kostí.',
    audience: ['men50', 'women50'],
    steps: [
      { exerciseId: 'sit-to-stand', goal: { sets: 3, value: 12 } },
      { exerciseId: 'wall-sit', goal: { sets: 3, value: 45 } },
      { exerciseId: 'step-up', goal: { sets: 3, value: 12 } },
      { exerciseId: 'squat', goal: { sets: 3, value: 15 } },
      { exerciseId: 'split-squat', goal: { sets: 3, value: 8 } },
    ],
  },
  {
    id: 'core-50',
    name: 'Pevný střed těla',
    description: 'Silné břicho šetrné k zádům: od brouka až ke zvedání nohou ve visu.',
    audience: ['men50'],
    steps: [
      { exerciseId: 'dead-bug', goal: { sets: 3, value: 12 } },
      { exerciseId: 'plank', goal: { sets: 3, value: 45 } },
      { exerciseId: 'side-plank', goal: { sets: 3, value: 30 } },
      { exerciseId: 'reverse-crunch', goal: { sets: 3, value: 12 } },
      { exerciseId: 'hanging-knee-raise', goal: { sets: 3, value: 10 } },
      { exerciseId: 'hanging-leg-raise', goal: { sets: 3, value: 8 } },
    ],
  },
  {
    id: 'balance',
    name: 'Jistá rovnováha',
    description: 'Prevence pádů: stabilita kotníků, kyčlí a středu těla.',
    audience: ['men50', 'women50'],
    steps: [
      { exerciseId: 'single-leg-stand', goal: { sets: 3, value: 20 } },
      { exerciseId: 'tandem-walk', goal: { sets: 3, value: 20 } },
      { exerciseId: 'single-leg-stand', goal: { sets: 3, value: 45 } },
      { exerciseId: 'bird-dog', goal: { sets: 3, value: 12 } },
    ],
  },
  {
    id: 'grip',
    name: 'Silný úchop a ramena',
    description: 'Vis, lopatky a cesta k prvnímu shybu, šetrně ke kloubům.',
    audience: ['men50', 'women50'],
    steps: [
      { exerciseId: 'dead-hang', goal: { sets: 3, value: 20 } },
      { exerciseId: 'australian-row', goal: { sets: 3, value: 10 } },
      { exerciseId: 'dead-hang', goal: { sets: 3, value: 45 } },
      { exerciseId: 'scapular-pull', goal: { sets: 3, value: 8 } },
      { exerciseId: 'negative-pullup', goal: { sets: 3, value: 4 } },
    ],
  },
  {
    id: 'pushup-50',
    name: 'Klik z podlahy',
    description: 'Postupně od zdi až ke klasickému kliku.',
    audience: ['men50', 'women50'],
    steps: [
      { exerciseId: 'wall-pushup', goal: { sets: 3, value: 15 } },
      { exerciseId: 'incline-pushup', goal: { sets: 3, value: 12 } },
      { exerciseId: 'pushup', goal: { sets: 3, value: 8 } },
    ],
  },
];

export function getSkill(id: string): Skill | undefined {
  return SKILLS.find((s) => s.id === id);
}
