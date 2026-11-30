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
    steps: [
      { exerciseId: 'squat', goal: { sets: 3, value: 25 } },
      { exerciseId: 'split-squat', goal: { sets: 3, value: 12 } },
      { exerciseId: 'shrimp-squat', goal: { sets: 3, value: 6 } },
      { exerciseId: 'pistol-squat', goal: { sets: 3, value: 5 } },
    ],
  },
];

export function getSkill(id: string): Skill | undefined {
  return SKILLS.find((s) => s.id === id);
}
