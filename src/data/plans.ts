import type { Plan } from './types';

export const BUILT_IN_PLANS: Plan[] = [
  {
    id: 'beginner-full-body',
    name: 'Začátečník – celé tělo',
    description: 'Základ pro první týdny. 2–3× týdně s dnem pauzy mezi tréninky.',
    builtIn: true,
    items: [
      { exerciseId: 'incline-pushup', sets: 3, value: 10, restSec: 60 },
      { exerciseId: 'australian-row', sets: 3, value: 8, restSec: 60 },
      { exerciseId: 'squat', sets: 3, value: 15, restSec: 60 },
      { exerciseId: 'glute-bridge', sets: 3, value: 12, restSec: 45 },
      { exerciseId: 'plank', sets: 3, value: 30, restSec: 45 },
    ],
  },
  {
    id: 'intermediate-upper',
    name: 'Mírně pokročilý – horní polovina',
    description: 'Tah a tlak s důrazem na shyby a dipy.',
    builtIn: true,
    items: [
      { exerciseId: 'pullup', sets: 4, value: 6, restSec: 120 },
      { exerciseId: 'dip', sets: 4, value: 8, restSec: 120 },
      { exerciseId: 'chinup', sets: 3, value: 8, restSec: 90 },
      { exerciseId: 'pike-pushup', sets: 3, value: 8, restSec: 90 },
      { exerciseId: 'hanging-knee-raise', sets: 3, value: 12, restSec: 60 },
    ],
  },
  {
    id: 'intermediate-legs-core',
    name: 'Mírně pokročilý – nohy a střed',
    description: 'Jednonožní cviky a statická síla středu těla.',
    builtIn: true,
    items: [
      { exerciseId: 'split-squat', sets: 3, value: 10, restSec: 90 },
      { exerciseId: 'shrimp-squat', sets: 3, value: 5, restSec: 90 },
      { exerciseId: 'calf-raise', sets: 3, value: 15, restSec: 45 },
      { exerciseId: 'hollow-hold', sets: 3, value: 30, restSec: 60 },
      { exerciseId: 'tuck-l-sit', sets: 3, value: 15, restSec: 60 },
    ],
  },
  {
    id: 'skills-statics',
    name: 'Dovednosti a statika',
    description: 'Krátké výdrže v kvalitě. Zařaď po rozcvičce, když jsi čerstvý.',
    builtIn: true,
    items: [
      { exerciseId: 'wall-handstand', sets: 3, value: 30, restSec: 90 },
      { exerciseId: 'planche-lean', sets: 3, value: 20, restSec: 90 },
      { exerciseId: 'tuck-front-lever', sets: 3, value: 10, restSec: 120 },
      { exerciseId: 'tuck-l-sit', sets: 3, value: 15, restSec: 60 },
    ],
  },
];
