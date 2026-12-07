import { useMemo, useState, type ChangeEvent } from 'react';
import { CATALOG, gymsForCity } from '@/data/catalog';
import { useStore } from '@/store';
import { DAY_KEYS, DAY_LABELS, GOAL_LABELS, TIME_LABELS, type DayKey, type Gender, type Goal, type TimeSlot } from '@/types';
import { supabase } from '../supabaseClient';

const STEPS = ['Кто вы', 'Город', 'Ваши залы', 'Расписание', 'Цель', 'Фото'];

export function Onboarding() {
  const { dispatch } = useStore();

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [city, setCity] = useState(CATALOG[0].city);
  const [gyms, setGyms] = useState<string[]>([]);
  const [days, setDays] = useState<DayKey[]>([]);
  const [time, setTime] = useState<TimeSlot>('evening');
  const [goal, setGoal] = useState<Goal>('both');
  const [bio, setBio] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');

  const cityGyms = useMemo(() => gymsForCity(city), [city]);

  const canNext =
    step === 0
      ? name.trim().length >= 2 && Number(age) >= 18 && Number(age) <= 80 && gender
      : step === 1
        ? !!city
        : step === 2
          ? gyms.length > 0
          : step === 3
            ? days.length > 0
            : true;

  const toggleGym = (g: string) =>
    setGyms((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  const toggleDay = (d: DayKey) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const onPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 900 / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPhoto(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const finish = () => {
    if (!canNext) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      setError('');
    } else {
      dispatch({
        type: 'SAVE_PROFILE',
        me: {
          name: name.trim(),
          age: Number(age),
          gender: gender!,
          city,
          gyms,
          days,
          time,
          goal,
          bio: bio.trim(),
          photo,
        },
      });
    }
  };

  const back = () => {
    setError('');
    setStep(Math.max(0, step - 1));
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-8 pt-6">
      <div className="flex items-center gap-2">
        <h1 className="font-display text-3xl tracking-wide">
          GYM<span className="text-[color:var(--brand)]">CRUSH</span>
        </h1>
        <span className="ml-auto text-[12px] font-semibold text-[color:var(--ink-soft)]">
          {step + 1} / {STEPS.length}
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[color:var(--line)]">
        <div
          className="h-full rounded-full bg-[color:var(--brand)] transition-all duration-300"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-[12px] font-semibold uppercase tracking-widest text-[color:var(--ink-soft)]">
        {STEPS[step]}
      </p>

      <div className="mt-6 flex-1">
        {step === 0 && (
          <div className="space-y-4">
            <label className="block">
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">Имя</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Как к вам обращаться"
                className="mt-1.5 w-full rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[color:var(--brand)]"
              />
            </label>
            <label className="block">
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">Возраст</span>
              <input
                value={age}
                onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 2))}
                inputMode="numeric"
                placeholder="18+"
                className="mt-1.5 w-full rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[color:var(--brand)]"
              />
            </label>
            <div>
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">Вы</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(
                  [
                    ['male', 'Парень'],
                    ['female', 'Девушка'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setGender(val)}
                    className={`pressable rounded-2xl border-2 py-3.5 text-[15px] font-bold ${
                      gender === val
                        ? 'border-[color:var(--brand)] bg-[#e8f1fe] text-[color:var(--brand)]'
                        : 'border-[color:var(--line)] bg-white text-[color:var(--ink-soft)]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-2">
            <p className="text-[14px] text-[color:var(--ink-soft)]">
              Знакомства происходят только внутри вашего города.
            </p>
            {CATALOG.map((c) => (
              <button
                key={c.city}
                onClick={() => {
                  setCity(c.city);
                  setGyms([]);
                }}
                className={`pressable w-full rounded-2xl border-2 px-4 py-4 text-left text-[16px] font-bold ${
                  city === c.city
                    ? 'border-[color:var(--brand)] bg-[#e8f1fe] text-[color:var(--brand)]'
                    : 'border-[color:var(--line)] bg-white'
                }`}
              >
                {c.city}
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="text-[14px] text-[color:var(--ink-soft)]">
              Выберите один или несколько залов — именно там вас увидят другие.
            </p>
            <div className="mt-4 space-y-2">
              {cityGyms.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGym(g)}
                  className={`pressable flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-[15px] font-semibold ${
                    gyms.includes(g)
                      ? 'border-[color:var(--brand)] bg-[#e8f1fe] text-[color:var(--brand)]'
                      : 'border-[color:var(--line)] bg-white'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
                      gyms.includes(g) ? 'border-[color:var(--brand)] bg-[color:var(--brand)]' : 'border-[color:var(--line)]'
                    }`}
                  >
                    {gyms.includes(g) && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </span>
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">Дни тренировок</span>
              <div className="mt-2 grid grid-cols-7 gap-1.5">
                {DAY_KEYS.map((d) => (
                  <button
                    key={d}
                    onClick={() => toggleDay(d)}
                    className={`pressable rounded-xl py-3 text-[13px] font-bold ${
                      days.includes(d)
                        ? 'bg-[color:var(--brand)] text-white'
                        : 'bg-white text-[color:var(--ink-soft)] border border-[color:var(--line)]'
                    }`}
                  >
                    {DAY_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">Время</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(Object.keys(TIME_LABELS) as TimeSlot[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`pressable rounded-xl border-2 px-2 py-3 text-[12px] font-bold leading-tight ${
                      time === t
                        ? 'border-[color:var(--brand)] bg-[#e8f1fe] text-[color:var(--brand)]'
                        : 'border-[color:var(--line)] bg-white text-[color:var(--ink-soft)]'
                    }`}
                  >
                    {TIME_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-2">
            <p className="text-[14px] text-[color:var(--ink-soft)]">Что вы ищете?</p>
            {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
              <button
                key={g}
                onClick={() => setGoal(g)}
                className={`pressable w-full rounded-2xl border-2 px-4 py-4 text-left text-[15px] font-bold ${
                  goal === g
                    ? 'border-[color:var(--brand)] bg-[#e8f1fe] text-[color:var(--brand)]'
                    : 'border-[color:var(--line)] bg-white'
                }`}
              >
                {GOAL_LABELS[g]}
              </button>
            ))}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <label
              htmlFor="photo"
              className="block cursor-pointer"
            >
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">Фото</span>
              <div className="mt-1.5 flex items-center gap-4">
                <div className="flex h-28 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[color:var(--line)] bg-white">
                  {photo ? (
                    <img src={photo} alt="Ваше фото" className="h-full w-full object-cover" />
                  ) : (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ink-soft)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                      <circle cx="12" cy="13" r="3" />
                    </svg>
                  )}
                </div>
                <span className="text-[13px] font-medium text-[color:var(--ink-soft)]">
                  {photo ? 'Нажмите, чтобы заменить' : 'Добавьте фото из галереи'}
                </span>
              </div>
              <input id="photo" type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
            </label>
            <label className="block">
              <span className="text-[13px] font-semibold text-[color:var(--ink-soft)]">О себе (необязательно)</span>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 140))}
                rows={3}
                placeholder="Например: тренируюсь 3 раза в неделю, люблю утренние тренировки"
                className="mt-1.5 w-full resize-none rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3.5 text-[16px] outline-none focus:border-[color:var(--brand)]"
              />
            </label>
            <p className="text-[12px] leading-relaxed text-[color:var(--ink-soft)]">
              Продолжая, вы подтверждаете, что вам есть 18 лет, и соглашаетесь с правилами
              сообщества. В прототипе данные хранятся только в вашем браузере.
            </p>
          </div>
        )}
      </div>

      {error && <p className="mb-3 text-center text-[13px] font-semibold text-[color:var(--danger)]">{error}</p>}

      <div className="flex gap-2">
        {step > 0 && (
          <button
            onClick={back}
            className="pressable rounded-2xl border-2 border-[color:var(--line)] bg-white px-6 py-3.5 text-[15px] font-bold text-[color:var(--ink-soft)]"
          >
            Назад
          </button>
        )}
        <button
                   onClick={async () => {
            if (!canNext) {
              setError(
                step === 0
                  ? 'Заполните имя, возраст (18+) и выберите пол'
                  : step === 2
                    ? 'Выберите хотя бы один зал'
                    : step === 3
                      ? 'Выберите хотя бы один день'
                      : 'Заполните поле',
              );
              return;
            }

            // Если это последний шаг — сохраняем в Supabase
            if (step === STEPS.length - 1) {
              try {
                                const tg = (window as any).Telegram?.WebApp;
                const tgUser = tg?.initDataUnsafe?.user;
                alert("Проверка! TG ID: " + (tgUser ? tgUser.id : "НЕТ ID"));
                if (tgUser) {
                                   await supabase.from('users').upsert({
                    telegram_id: tgUser.id,
                    name: name.trim(),
                    age: Number(age),
                    city: city,
                    gym_id: gyms.join(', '),
                    bio: bio.trim(),
                  }, { onConflict: 'telegram_id' });
                  console.log('✅ Данные сохранены в Supabase!');
                }
              } catch (e) {
                alert('Ошибка базы: ' + JSON.stringify(e));
                console.error('Ошибка БД:', e);
              }
            }
            
            finish();
          }}
          className="pressable flex-1 rounded-2xl bg-[color:var(--brand)] py-3.5 text-[15px] font-bold text-white"
        >
          {step === STEPS.length - 1 ? 'Начать' : 'Далее'}
        </button>
      </div>
    </div>
  );
}
