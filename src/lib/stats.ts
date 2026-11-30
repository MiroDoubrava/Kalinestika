import type { Session, SkillStep } from '@/data/types';

const DAY = 24 * 60 * 60 * 1000;

function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Počet po sobě jdoucích týdnů (včetně aktuálního nebo minulého), ve kterých proběhl aspoň jeden trénink. */
export function weekStreak(sessions: Session[], now = Date.now()): number {
  if (sessions.length === 0) return 0;
  const weekStart = (ts: number) => {
    const d = new Date(startOfDay(ts));
    const dow = (d.getDay() + 6) % 7; // pondělí = 0
    return d.getTime() - dow * DAY;
  };
  const weeks = new Set(sessions.map((s) => weekStart(s.startedAt)));
  let cursor = weekStart(now);
  if (!weeks.has(cursor)) cursor -= 7 * DAY; // aktuální týden ještě může přijít
  let streak = 0;
  while (weeks.has(cursor)) {
    streak++;
    cursor -= 7 * DAY;
  }
  return streak;
}

export function sessionsThisWeek(sessions: Session[], now = Date.now()): number {
  const d = new Date(startOfDay(now));
  const monday = d.getTime() - ((d.getDay() + 6) % 7) * DAY;
  return sessions.filter((s) => s.startedAt >= monday).length;
}

/** Počet tréninků za posledních `days` dní, po dnech (nejstarší první). */
export function dailyCounts(sessions: Session[], days: number, now = Date.now()) {
  const counts = new Map<string, number>();
  for (const s of sessions) counts.set(dayKey(s.startedAt), (counts.get(dayKey(s.startedAt)) ?? 0) + 1);
  const today = startOfDay(now);
  return Array.from({ length: days }, (_, i) => {
    const ts = today - (days - 1 - i) * DAY;
    return { ts, count: counts.get(dayKey(ts)) ?? 0 };
  });
}

export function completedSets(session: Session): number {
  return session.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
}

export function totalReps(session: Session): number {
  return session.exercises.reduce(
    (n, e) => n + e.sets.filter((s) => s.done).reduce((m, s) => m + s.value, 0),
    0,
  );
}

/** Nejlepší výkon (opakování / sekundy) v jedné sérii pro každý cvik. */
export function personalBests(sessions: Session[]): Map<string, { value: number; ts: number }> {
  const best = new Map<string, { value: number; ts: number }>();
  for (const s of sessions) {
    for (const e of s.exercises) {
      for (const set of e.sets) {
        if (!set.done) continue;
        const cur = best.get(e.exerciseId);
        if (!cur || set.value > cur.value) best.set(e.exerciseId, { value: set.value, ts: s.startedAt });
      }
    }
  }
  return best;
}

/** Historie nejlepší série daného cviku po trénincích (nejstarší první). */
export function exerciseHistory(sessions: Session[], exerciseId: string) {
  return sessions
    .map((s) => {
      const e = s.exercises.find((x) => x.exerciseId === exerciseId);
      const done = e?.sets.filter((x) => x.done) ?? [];
      if (done.length === 0) return null;
      return { ts: s.startedAt, best: Math.max(...done.map((x) => x.value)), sets: done.length };
    })
    .filter((x): x is { ts: number; best: number; sets: number } => x !== null)
    .sort((a, b) => a.ts - b.ts);
}

/** Zda některý trénink splnil cíl kroku dovednosti (počet sérií s hodnotou ≥ cíl). */
export function goalMet(sessions: Session[], step: SkillStep): Session | undefined {
  return sessions.find((s) =>
    s.exercises.some(
      (e) =>
        e.exerciseId === step.exerciseId &&
        e.sets.filter((x) => x.done && x.value >= step.goal.value).length >= step.goal.sets,
    ),
  );
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });
}

export function formatDuration(ms: number): string {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}
