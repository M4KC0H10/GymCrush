import { useState } from 'react';
import { MOCK_USERS } from '@/data/mocks';
import { useStore } from '@/store';
import { PremiumModal } from '@/components/PremiumModal';

export function LikesScreen() {
  const { state, likesCount } = useStore();
  const [premiumOpen, setPremiumOpen] = useState(false);

  const likers = MOCK_USERS.filter(
    (u) => u.city === state.me?.city && u.likedMe && !state.seen.includes(u.id),
  );

  return (
    <div className="flex h-full flex-col px-5 pt-5">
      <h1 className="font-display text-3xl tracking-wide">
        ЛАЙКИ <span className="text-[color:var(--brand)]">({state.premium ? likesCount : likesCount})</span>
      </h1>
      <p className="mt-1 text-[13px] text-[color:var(--ink-soft)]">
        {state.premium ? 'Люди, которым вы понравились' : 'Эти люди уже лайкнули вас'}
      </p>

      {likers.length === 0 ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-[color:var(--line)] p-8 text-center">
          <p className="font-display text-2xl tracking-wide">ПОКА ТИШИНА</p>
          <p className="mt-2 text-sm text-[color:var(--ink-soft)]">
            Листайте карточки — взаимный лайк здесь почти гарантированно перерастает в знакомство
            вживую.
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {likers.slice(0, 9).map((u) => (
            <button
              key={u.id}
              onClick={() => !state.premium && setPremiumOpen(true)}
              className="pressable relative aspect-[3/4] overflow-hidden rounded-2xl"
              aria-label={state.premium ? `Профиль: ${u.name}` : 'Лайк скрыт — откроется с Premium'}
            >
              <img
                src={u.photo}
                alt=""
                className={`h-full w-full object-cover object-top ${state.premium ? '' : 'blur-md scale-110'}`}
                draggable={false}
              />
              {state.premium && (
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {u.name}
                </span>
              )}
              {!state.premium && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 backdrop-blur">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  </span>
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {!state.premium && likesCount > 0 && (
        <button
          onClick={() => setPremiumOpen(true)}
          className="pressable mt-5 w-full rounded-2xl bg-[color:var(--ink)] py-3.5 text-[15px] font-bold text-white"
        >
          Разблокировать, кто это — Premium
        </button>
      )}

      <PremiumModal open={premiumOpen} onClose={() => setPremiumOpen(false)} />
    </div>
  );
}
