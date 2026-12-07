import { useStore } from '@/store';
import { DAY_LABELS, GOAL_LABELS, TIME_LABELS } from '@/types';
import { shareAppLink } from '@/lib/tg';
import { useState } from 'react';

export function ProfileScreen() {
  const { state, dispatch } = useStore();
  const [copied, setCopied] = useState(false);
  const me = state.me!;

  const share = () => {
    shareAppLink('GymCrush — знакомства внутри твоего зала');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex h-full flex-col px-5 pt-5">
      <h1 className="font-display text-3xl tracking-wide">ПРОФИЛЬ</h1>

      <div className="mt-4 overflow-hidden rounded-3xl bg-white shadow-sm">
        <div className="flex items-center gap-4 p-4">
          <div className="flex h-20 w-16 items-center justify-center overflow-hidden rounded-2xl bg-[color:var(--paper)]">
            {me.photo ? (
              <img src={me.photo} alt="Ваше фото" className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-3xl text-[color:var(--ink-soft)]">
                {me.name[0]?.toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="font-display text-3xl leading-none">
              {me.name}, {me.age}
            </p>
            <p className="mt-1 text-[13px] text-[color:var(--ink-soft)]">
              {me.city} · {GOAL_LABELS[me.goal]}
            </p>
            {state.premium && (
              <span className="mt-1.5 inline-block rounded-full bg-[color:var(--ink)] px-2.5 py-1 text-[11px] font-bold text-white">
                PREMIUM
              </span>
            )}
          </div>
        </div>
        <div className="border-t border-[color:var(--line)] px-4 py-3">
          <p className="text-[12px] font-semibold uppercase tracking-widest text-[color:var(--ink-soft)]">
            Мои залы
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {me.gyms.map((g) => (
              <span key={g} className="rounded-full bg-[#e8f1fe] px-3 py-1.5 text-[12px] font-bold text-[color:var(--brand)]">
                {g}
              </span>
            ))}
          </div>
        </div>
        <div className="border-t border-[color:var(--line)] px-4 py-3">
          <p className="text-[12px] font-semibold uppercase tracking-widest text-[color:var(--ink-soft)]">
            Расписание
          </p>
          <p className="mt-1.5 text-[14px] font-medium">
            {me.days.map((d) => DAY_LABELS[d]).join(', ')} · {TIME_LABELS[me.time]}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <button
          onClick={share}
          className="pressable w-full rounded-2xl bg-[color:var(--brand)] py-3.5 text-[15px] font-bold text-white"
        >
          {copied ? 'Ссылка готова к отправке' : 'Пригласить друзей в GymCrush'}
        </button>
        <button
          onClick={() => dispatch({ type: 'RESET' })}
          className="pressable w-full rounded-2xl border-2 border-[color:var(--line)] bg-white py-3 text-[14px] font-semibold text-[color:var(--ink-soft)]"
        >
          Заполнить анкету заново
        </button>
      </div>

      <p className="mt-auto pb-24 pt-6 text-center text-[12px] leading-relaxed text-[color:var(--ink-soft)]">
        Прототип v0.1 · данные хранятся локально в браузере · фото людей сгенерированы, любые
        совпадения случайны
      </p>
    </div>
  );
}
