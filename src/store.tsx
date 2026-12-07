import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AppState, ChatMessage, Me, TabKey } from '@/types';
import { MOCK_USERS, REPLY_POOL } from '@/data/mocks';

const STORAGE_KEY = 'gymcrush_v1';

const initialState: AppState = {
  me: null,
  tab: 'deck',
  seen: [],
  matches: [],
  likesSent: [],
  chats: {},
  chatWith: null,
  lastMatch: null,
  premium: false,
};

type Action =
  | { type: 'SAVE_PROFILE'; me: Me }
  | { type: 'SET_TAB'; tab: TabKey }
  | { type: 'SWIPE'; userId: string; dir: 'left' | 'right' }
  | { type: 'OPEN_CHAT'; userId: string }
  | { type: 'CLOSE_CHAT' }
  | { type: 'SEND_MESSAGE'; userId: string; text: string }
  | { type: 'CLOSE_MATCH_MODAL' }
  | { type: 'SET_PREMIUM'; value: boolean }
  | { type: 'RESET' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SAVE_PROFILE':
      return { ...state, me: action.me };
    case 'SET_TAB':
      return { ...state, tab: action.tab, chatWith: null };
    case 'SWIPE': {
      const seen = state.seen.includes(action.userId)
        ? state.seen
        : [...state.seen, action.userId];
      if (action.dir === 'left') return { ...state, seen };
      const user = MOCK_USERS.find((u) => u.id === action.userId);
      const isMatch = !!user?.likedMe;
      return {
        ...state,
        seen,
        likesSent: state.likesSent.includes(action.userId)
          ? state.likesSent
          : [...state.likesSent, action.userId],
        matches: isMatch && !state.matches.includes(action.userId) ? [...state.matches, action.userId] : state.matches,
        lastMatch: isMatch ? action.userId : null,
      };
    }
    case 'OPEN_CHAT':
      return { ...state, chatWith: action.userId };
    case 'CLOSE_CHAT':
      return { ...state, chatWith: null };
    case 'SEND_MESSAGE': {
      const msg: ChatMessage = {
        id: `m${Date.now()}`,
        fromMe: true,
        text: action.text,
        ts: Date.now(),
      };
      const current = state.chats[action.userId] ?? [];
      /* демо-ответ от собеседника */
      const reply: ChatMessage = {
        id: `r${Date.now()}`,
        fromMe: false,
        text: REPLY_POOL[(current.length / 2) % REPLY_POOL.length | 0],
        ts: Date.now() + 1,
      };
      return {
        ...state,
        chats: { ...state.chats, [action.userId]: [...current, msg, reply] },
      };
    }
    case 'CLOSE_MATCH_MODAL':
      return { ...state, lastMatch: null };
    case 'SET_PREMIUM':
      return { ...state, premium: action.value };
    case 'RESET':
      return { ...initialState };
    default:
      return state;
  }
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    return { ...initialState, ...(JSON.parse(raw) as AppState) };
  } catch {
    return initialState;
  }
}

interface StoreValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  deckUsers: typeof MOCK_USERS;
  likesCount: number;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* фото в localStorage может не влезть — не критично для прототипа */
    }
  }, [state]);

  const value = useMemo<StoreValue>(() => {
    const myGyms = new Set(state.me?.gyms ?? []);
    const deckUsers = MOCK_USERS.filter(
      (u) => u.city === state.me?.city && u.gyms.some((g) => myGyms.has(g)) && !state.seen.includes(u.id),
    );
    const likesCount = MOCK_USERS.filter(
      (u) => u.city === state.me?.city && u.likedMe && !state.seen.includes(u.id),
    ).length;
    return { state, dispatch, deckUsers, likesCount };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore outside provider');
  return ctx;
}

export function getUser(id: string) {
  return MOCK_USERS.find((u) => u.id === id);
}
