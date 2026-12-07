import type { ReactNode } from 'react';
import type { TabKey } from '@/types';
import { useStore } from '@/store';

const TABS: { key: TabKey; label: string; icon: ReactNode }[] = [
  {
    key: 'deck',
    label: 'Карточки',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="14" height="17" rx="2" />
        <path d="M8 2h13a1 1 0 0 1 1 1v16" />
      </svg>
    ),
  },
  {
    key: 'matches',
    label: 'Пары',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.3a5 5 0 1 1 7.5 6.3Z" />
      </svg>
    ),
  },
  {
    key: 'likes',
    label: 'Лайки',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 10v12" />
        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
      </svg>
    ),
  },
  {
    key: 'profile',
    label: 'Профиль',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
      </svg>
    ),
  },
];

export function TabBar() {
  const { state, dispatch, likesCount } = useStore();
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 mx-auto max-w-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Основная навигация"
    >
      <div className="grid grid-cols-4 border-t border-[color:var(--line)] bg-white/95 backdrop-blur">
        {TABS.map((t) => {
          const active = state.tab === t.key && !state.chatWith;
          return (
            <button
              key={t.key}
              onClick={() => dispatch({ type: 'SET_TAB', tab: t.key })}
              className="pressable relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold"
              style={{ color: active ? 'var(--brand)' : 'var(--ink-soft)', minHeight: 56 }}
              aria-current={active ? 'page' : undefined}
            >
              {t.icon}
              {t.label}
              {t.key === 'likes' && likesCount > 0 && !state.premium && (
                <span className="absolute right-[calc(50%-22px)] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[color:var(--brand)] px-1 text-[10px] font-bold text-white">
                  {likesCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
