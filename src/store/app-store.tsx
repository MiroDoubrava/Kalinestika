import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { BUILT_IN_PLANS } from '@/data/plans';
import { PROFILES, type Profile } from '@/data/profiles';
import type { Plan, ProfileId, Session } from '@/data/types';

const STORAGE_KEY = 'kalistenika/state/v1';

type PersistedState = {
  customPlans: Plan[];
  sessions: Session[];
  /** Index aktuálního kroku pro každou dovednost (kroky s nižším indexem jsou splněné). */
  skillProgress: Record<string, number>;
  profileId: ProfileId;
  /** Zvukové signály odpočtu. */
  soundOn: boolean;
  /** Hlasové odpočítávání česky (když je zvuk zapnutý). */
  voiceOn: boolean;
};

const EMPTY_STATE: PersistedState = {
  customPlans: [],
  sessions: [],
  skillProgress: {},
  profileId: 'general',
  soundOn: true,
  voiceOn: true,
};

type AppStore = PersistedState & {
  ready: boolean;
  profile: Profile;
  setProfile: (id: ProfileId) => void;
  setSoundOn: (on: boolean) => void;
  setVoiceOn: (on: boolean) => void;
  plans: Plan[];
  getPlan: (id: string) => Plan | undefined;
  savePlan: (plan: Plan) => void;
  deletePlan: (id: string) => void;
  addSession: (session: Session) => void;
  deleteSession: (id: string) => void;
  setSkillStep: (skillId: string, step: number) => void;
  resetAll: () => void;
};

const AppStoreContext = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState({ ...EMPTY_STATE, ...(JSON.parse(raw) as Partial<PersistedState>) });
      })
      .catch((e) => console.warn('Načtení dat selhalo', e))
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((e) =>
      console.warn('Uložení dat selhalo', e),
    );
  }, [state]);

  const plans = useMemo(() => [...BUILT_IN_PLANS, ...state.customPlans], [state.customPlans]);

  const getPlan = useCallback((id: string) => plans.find((p) => p.id === id), [plans]);

  const savePlan = useCallback((plan: Plan) => {
    setState((s) => {
      const exists = s.customPlans.some((p) => p.id === plan.id);
      return {
        ...s,
        customPlans: exists
          ? s.customPlans.map((p) => (p.id === plan.id ? plan : p))
          : [...s.customPlans, plan],
      };
    });
  }, []);

  const deletePlan = useCallback((id: string) => {
    setState((s) => ({ ...s, customPlans: s.customPlans.filter((p) => p.id !== id) }));
  }, []);

  const addSession = useCallback((session: Session) => {
    setState((s) => ({ ...s, sessions: [session, ...s.sessions] }));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }));
  }, []);

  const setSkillStep = useCallback((skillId: string, step: number) => {
    setState((s) => ({ ...s, skillProgress: { ...s.skillProgress, [skillId]: step } }));
  }, []);

  const setProfile = useCallback((profileId: ProfileId) => {
    setState((s) => ({ ...s, profileId }));
  }, []);

  const setSoundOn = useCallback((soundOn: boolean) => {
    setState((s) => ({ ...s, soundOn }));
  }, []);

  const setVoiceOn = useCallback((voiceOn: boolean) => {
    setState((s) => ({ ...s, voiceOn }));
  }, []);

  const profile = PROFILES[state.profileId] ?? PROFILES.general;

  const resetAll = useCallback(() => setState(EMPTY_STATE), []);

  const value = useMemo<AppStore>(
    () => ({
      ...state,
      ready,
      profile,
      setProfile,
      setSoundOn,
      setVoiceOn,
      plans,
      getPlan,
      savePlan,
      deletePlan,
      addSession,
      deleteSession,
      setSkillStep,
      resetAll,
    }),
    [state, ready, profile, setProfile, setSoundOn, setVoiceOn, plans, getPlan, savePlan, deletePlan, addSession, deleteSession, setSkillStep, resetAll],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore musí být uvnitř AppStoreProvider');
  return ctx;
}

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
