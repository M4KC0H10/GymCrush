import { getUser, useStore } from '@/store';
import { hapticLight } from '@/lib/tg';
import { useEffect } from 'react';

export function MatchModal() {
  const { state, dispatch } = useStore();
  const user = state.lastMatch ? getUser(state.lastMatch) : null;

  useEffect(() => {
    if (user) hapticLight();
  }, [user]);

  if (!user) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Новая пара"
      onClick={() => dispatch({ type: 'CLOSE_MATCH_MODAL' })}
    >
      <div
        className="pop-in w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-display text-4xl tracking-wide text-[color:var(--brand)]">ЭТО ВЗАИМНО!</p>
        <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
          Вы с {user.name} лайкнули друг друга в «{user.gyms[0]}»
        </p>
        <div className="relative mx-auto mt-5 flex w-fit items-center">
          <img
            src={user.photo}
            alt={user.name}
            className="h-24 w-24 rounded-2xl border-4 border-white object-cover object-top shadow-lg"
          />
          <img
            src={state.me?.photo ?? '/icon-192.png'}
            alt="Ваше фото"
            className="-ml-6 h-24 w-24 rounded-2xl border-4 border-white object-cover object-top shadow-lg"
          />
        </div>
        <button
          className="pressable mt-6 w-full rounded-2xl bg-[color:var(--brand)] py-3.5 text-[15px] font-bold text-white"
          onClick={() => {
            dispatch({ type: 'CLOSE_MATCH_MODAL' });
            dispatch({ type: 'OPEN_CHAT', userId: user.id });
          }}
        >
          Написать первым сообщением
        </button>
        <button
          className="pressable mt-2 w-full rounded-2xl py-3 text-[14px] font-semibold text-[color:var(--ink-soft)]"
          onClick={() => dispatch({ type: 'CLOSE_MATCH_MODAL' })}
        >
          Продолжить листать
        </button>
      </div>
    </div>
  );
}
