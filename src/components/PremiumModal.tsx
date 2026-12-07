import { useState } from 'react';
import { useStore } from '@/store';

export function PremiumModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch } = useStore();
  const [demoNote, setDemoNote] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="GymCrush Premium"
      onClick={onClose}
    >
      <div
        className="pop-in max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 pb-8 no-scrollbar sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1.5 w-10 rounded-full bg-[color:var(--line)] sm:hidden" />
        <p className="font-display mt-4 text-3xl tracking-wide">GYMCRUSH PREMIUM</p>
        <p className="mt-1 text-sm text-[color:var(--ink-soft)]">
          Смотрите, кто поставил вам лайк, — ещё до того, как листнёте его анкету.
        </p>
        <ul className="mt-4 space-y-2.5 text-[14px] font-medium">
          {['Полный список тех, кто вас лайкнул', 'Неограниченные свайпы', 'Буст анкеты на 30 минут в день'].map(
            (f) => (
              <li key={f} className="flex items-center gap-2.5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                {f}
              </li>
            ),
          )}
        </ul>
        <div className="mt-5 rounded-2xl border border-[color:var(--line)] p-4 text-center">
          <span className="font-display text-4xl">299 ₽</span>
          <span className="text-sm text-[color:var(--ink-soft)]"> / месяц</span>
        </div>
        <button
          className="pressable mt-4 w-full rounded-2xl bg-[color:var(--brand)] py-3.5 text-[15px] font-bold text-white"
          onClick={() => setDemoNote(true)}
        >
          Оформить Premium
        </button>
        {demoNote && (
          <p className="pop-in mt-3 rounded-xl bg-[#fff4e5] px-3 py-2.5 text-center text-[13px] font-medium text-[#8a5a00]">
            Это прототип: оплата пока не подключена. Для демонстрации Premium можно включить кнопкой ниже.
          </p>
        )}
        <button
          className="pressable mt-2 w-full rounded-2xl py-3 text-[14px] font-semibold text-[color:var(--ink-soft)]"
          onClick={() => {
            dispatch({ type: 'SET_PREMIUM', value: true });
            onClose();
          }}
        >
          Включить Premium для демо
        </button>
      </div>
    </div>
  );
}
