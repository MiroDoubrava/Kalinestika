export type Category = 'push' | 'pull' | 'legs' | 'core' | 'balance' | 'lymph' | 'pilates' | 'skill';

/** Profil uživatele – mění doporučení, pauzy a upozornění. */
export type ProfileId = 'general' | 'men50' | 'women50';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

/** Jak se cvik měří: počtem opakování nebo výdrží v sekundách. */
export type Measure = 'reps' | 'time';

export type Exercise = {
  id: string;
  name: string;
  category: Category;
  difficulty: Difficulty;
  measure: Measure;
  muscles: string[];
  equipment: string[];
  description: string;
  cues: string[];
  /** Lehčí varianta (regrese). */
  easier?: string;
  /** Těžší varianta (progrese). */
  harder?: string;
};

export type Target = {
  sets: number;
  /** Opakování, nebo sekundy pro cviky typu `time`. */
  value: number;
};

export type PlanItem = {
  exerciseId: string;
  sets: number;
  value: number;
  restSec: number;
};

export type Plan = {
  id: string;
  name: string;
  description: string;
  items: PlanItem[];
  builtIn?: boolean;
  /** Pro které profily je plán doporučený (bez uvedení = pro všechny). */
  audience?: ProfileId[];
};

export type SkillStep = {
  exerciseId: string;
  /** Cíl, po jehož splnění lze postoupit na další krok. */
  goal: Target;
};

export type Skill = {
  id: string;
  name: string;
  description: string;
  steps: SkillStep[];
  /** Pro které profily je dovednost doporučená (bez uvedení = pro všechny). */
  audience?: ProfileId[];
};

export type LoggedSet = {
  value: number;
  done: boolean;
};

export type SessionExercise = {
  exerciseId: string;
  targetValue: number;
  sets: LoggedSet[];
};

export type Session = {
  id: string;
  planId: string;
  planName: string;
  startedAt: number;
  finishedAt: number;
  exercises: SessionExercise[];
};
