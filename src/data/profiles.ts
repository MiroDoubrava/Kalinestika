import type { Exercise, ProfileId } from './types';

export type Suitability = 'recommended' | 'ok' | 'caution';

export type Profile = {
  id: ProfileId;
  label: string;
  shortLabel: string;
  description: string;
  /** Násobek délky pauz mezi sériemi. */
  restMultiplier: number;
  /** Doporučená rozcvička (zobrazí se na začátku tréninku). */
  warmup: string[];
  tips: string[];
  recommended: Set<string>;
  caution: Set<string>;
  /** Poznámky ke konkrétním cvikům pro tento profil. */
  notes: Record<string, string>;
};

/** Pokročilé cviky s vysokou zátěží šlach a kloubů – po 50 jen s průpravou. */
const ADVANCED_JOINT_LOAD = [
  'muscle-up',
  'explosive-pullup',
  'one-arm-pushup',
  'archer-pushup',
  'wall-hspu',
  'tuck-planche',
  'straddle-planche',
  'front-lever',
  'adv-tuck-front-lever',
  'freestanding-handstand',
  'pistol-squat',
  'shrimp-squat',
];

export const PROFILES: Record<ProfileId, Profile> = {
  general: {
    id: 'general',
    label: 'Obecný',
    shortLabel: 'Obecný',
    description: 'Výchozí nastavení bez úprav podle věku.',
    restMultiplier: 1,
    warmup: [],
    tips: [],
    recommended: new Set(),
    caution: new Set(),
    notes: {},
  },
  men50: {
    id: 'men50',
    label: 'Muž 50+',
    shortLabel: 'Muži 50+',
    description:
      'Důraz na udržení svalové hmoty, silné břicho a střed těla, zdravá ramena a lokty a rovnováhu. Delší pauzy na regeneraci.',
    restMultiplier: 1.3,
    warmup: ['cat-cow', 'thoracic-rotation', 'bird-dog'],
    tips: [
      'Před každým tréninkem se 5–10 minut rozcvič, šlachy po 50 potřebují víc času.',
      'Sílu buduj 2–3× týdně, mezi tréninky stejné partie nech aspoň 48 h.',
      'Svalovou hmotu podpoří dostatek bílkovin (zhruba 1,2–1,6 g na kg váhy).',
      'Bolest v kloubu (ne svalová únava) = stop. Zvol lehčí variantu cviku.',
      'Zařazuj cviky na rovnováhu, snižují riziko pádů.',
      'Silné břicho a střed těla chrání záda. Zařaď je do každého tréninku, stačí 5–10 minut.',
      'U cviků na břicho vydechuj při námaze a drž bedra u země, záda ti poděkují.',
      'Po dlouhém sezení stačí 5 minut plánu Lymfa – ranní rozproudění, nohy budou lehčí.',
    ],
    recommended: new Set([
      'pi-roller-bridge',
      'pi-ball-knees-bridge',
      'pi-step-pelvic-curl',
      'pi-ring-overhead',
      'pi-ring-rotation',
      'pi-roller-side-bend',
      'pi-ball-knee-sway',
      'pi-ball-tabletop-drop',
      'pi-ring-swan',
      'pi-ball-calves-rest',
      'pi-ring-hamstring',
      'pi-roller-chest-opener',
      'pi-cushion-back-opener',
      'pi-roller-toe-tap',
      'pi-cushion-plank',
      'diaphragm-breathing',
      'ankle-pumps',
      'heel-bounce',
      'march-in-place',
      'arm-circles',
      'legs-up-wall',
      'overhead-reach',
      'pump-squat',
      'leg-swings',
      'knee-to-chest',
      'bicycle-legs',
      'lying-arm-raise',
      'incline-pushup',
      'pushup',
      'australian-row',
      'dead-hang',
      'scapular-pull',
      'negative-pullup',
      'chinup',
      'sit-to-stand',
      'step-up',
      'squat',
      'split-squat',
      'glute-bridge',
      'calf-raise',
      'plank',
      'side-plank',
      'reverse-crunch',
      'hanging-knee-raise',
      'hollow-hold',
      'bird-dog',
      'dead-bug',
      'single-leg-stand',
      'thoracic-rotation',
      'cat-cow',
    ]),
    caution: new Set([...ADVANCED_JOINT_LOAD, 'dip', 'pi-ball-pike']),
    notes: {
      dip: 'Hluboké dipy zatěžují přední část ramen. Jdi jen do 90° v loktech.',
      pullup: 'Začínej z aktivního visu a vyhni se švihu, šetříš tím lokty a ramena.',
      'pike-pushup': 'Při potížích s rameny zmenši rozsah nebo zůstaň u kliků na vyvýšenou podložku.',
      'hanging-leg-raise': 'Pokud tě bolí bedra, nahraď cvik broukem (dead bug) nebo přitahováním kolen ve visu.',
      'hanging-knee-raise': 'Výborný cvik na spodní břicho. Kolena přitahuj pomalu a nehoupej se.',
      'hollow-hold': 'Bedra musí zůstat na zemi. Když se odlepují, pokrč kolena.',
      'side-plank': 'Posiluje šikmé svaly břicha, které stabilizují páteř. Začni klidně s oporou o kolena.',
      'reverse-crunch': 'Šetrnější k šíji než klasické sedy-lehy. Pánev zvedej jen lehce.',
      plank: 'Začni na 20–30 s a postupně prodlužuj. Kvalita je důležitější než délka výdrže.',
      'dead-hang': 'Výborný cvik pro úchop i zdraví ramen. Síla úchopu souvisí s celkovým zdravím.',
    },
  },
  women50: {
    id: 'women50',
    label: 'Žena 50+',
    shortLabel: 'Ženy 50+',
    description:
      'Důraz na hustotu kostí (zatížení nohou, mírné dopady), rovnováhu, držení těla a šetrnost k pánevnímu dnu.',
    restMultiplier: 1.3,
    warmup: ['cat-cow', 'thoracic-rotation', 'single-leg-stand'],
    tips: [
      'Po menopauze rychleji ubývá kostní hmota. Silový trénink a mírné dopady ji pomáhají udržet.',
      'Trénuj rovnováhu každý den, stačí pár minut při čištění zubů.',
      'Při cvicích na břicho vydechuj při námaze a nezadržuj dech, šetříš pánevní dno.',
      'Máš-li osteoporózu, vynech hluboké předklony s kulatými zády a poraď se s lékařem.',
      'Postupuj pomalu: raději víc opakování v dobré technice než těžší variantu.',
      'Oteklé nohy po dni? Zkus plán Lymfa – vleže a šetrně: dýchání do břicha a nohy nahoru o zeď.',
    ],
    recommended: new Set([
      'pi-roller-bridge',
      'pi-ball-knees-bridge',
      'pi-step-pelvic-curl',
      'pi-ring-overhead',
      'pi-ring-rotation',
      'pi-roller-side-bend',
      'pi-ball-knee-sway',
      'pi-ball-tabletop-drop',
      'pi-ring-swan',
      'pi-ball-calves-rest',
      'pi-ring-hamstring',
      'pi-roller-chest-opener',
      'pi-cushion-back-opener',
      'diaphragm-breathing',
      'ankle-pumps',
      'heel-bounce',
      'march-in-place',
      'arm-circles',
      'legs-up-wall',
      'overhead-reach',
      'pump-squat',
      'leg-swings',
      'knee-to-chest',
      'bicycle-legs',
      'lying-arm-raise',
      'wall-pushup',
      'incline-pushup',
      'australian-row',
      'dead-hang',
      'sit-to-stand',
      'step-up',
      'squat',
      'wall-sit',
      'glute-bridge',
      'calf-raise',
      'calf-raise-heel-drop',
      'single-leg-stand',
      'tandem-walk',
      'bird-dog',
      'dead-bug',
      'plank',
      'cat-cow',
      'thoracic-rotation',
    ]),
    caution: new Set([
      ...ADVANCED_JOINT_LOAD,
      'hanging-leg-raise',
      'hollow-hold',
      'l-sit',
      'dip',
      // předklony s kulatými zády – opatrně při osteoporóze
      'pi-ring-rollback',
      'pi-step-vsit',
      'pi-roller-knee-tuck',
      'pi-ball-pike',
    ]),
    notes: {
      'hollow-hold': 'Vyvíjí velký tlak na pánevní dno. Začni broukem (dead bug).',
      'pi-ring-rollback': 'Rolování s kulatými zády – při osteoporóze vynech nebo jen malý rozsah.',
      'pi-step-vsit': 'Velký tlak v břiše a kulatá záda. Šetrnější je spouštění nohou s míčkem.',
      'pi-ring-hamstring': 'Výborné protažení. Pánev nech na zemi a nohu netahej přes bolest.',
      'hanging-leg-raise': 'Velký tlak v břiše. Vhodnější je brouk (dead bug) nebo bird-dog.',
      plank: 'Pokud cítíš tlak dolů v pánvi, zkrať výdrž nebo dělej prkno na kolenou.',
      'calf-raise-heel-drop': 'Mírné dopady stimulují kosti. Začni opatrně, s oporou.',
      'single-leg-stand': 'Drž se opěradla židle, dokud nebudeš jistá.',
      squat: 'Klidně dřepuj na židli a zpět, plný rozsah přijde s časem.',
    },
  },
};

export const PROFILE_LIST = Object.values(PROFILES);

export function suitability(profile: Profile, exercise: Exercise): Suitability {
  if (profile.recommended.has(exercise.id)) return 'recommended';
  if (profile.caution.has(exercise.id)) return 'caution';
  return 'ok';
}

export function adjustedRest(profile: Profile, restSec: number): number {
  return Math.round((restSec * profile.restMultiplier) / 5) * 5;
}

/** Zda je plán nebo dovednost určena pro daný profil (bez `audience` = pro všechny). */
export function isForProfile(audience: ProfileId[] | undefined, profileId: ProfileId): boolean {
  return !audience || audience.includes(profileId);
}
