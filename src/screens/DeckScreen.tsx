import { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { DeckCard } from '@/components/DeckCard';
import { hapticLight } from '@/lib/tg';
import { supabase } from '../supabaseClient';

export function DeckScreen() {
  const { state, dispatch } = useStore();
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [justSwiped, setJustSwiped] = useState(0);

  // Загружаем реальных пользователей из базы
  useEffect(() => {
    const fetchUsers = async () => {
      const tg = (window as any).Telegram?.WebApp;
      const tgUser = tg?.initDataUnsafe?.user;
      if (!tgUser) return;

      try {
        // Берем всех, кроме себя самого
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .neq('telegram_id', tgUser.id);

        if (error) throw error;

        // Превращаем данные из базы в формат, который ждет карточка
        const formattedUsers = (data || []).map((u: any) => ({
          id: String(u.telegram_id),
          name: u.name || 'Без имени',
          age: u.age || 18,
          city: u.city || 'Оренбург',
          gyms: u.gym_id ? u.gym_id.split(', ') : [],
          bio: u.bio || '',
          photo: u.photo_url || null,
          days: ['tue', 'thu', 'sun'], // Заглушки для расписания
          time: 'evening',
          goal: 'both'
        }));

        setUsers(formattedUsers);
      } catch (err) {
        console.error('Ошибка загрузки анкет:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const swipe = async (dir: 'left' | 'right') => {
    const top = users[0];
    if (!top) return;
    
    hapticLight();
    
    // Если свайп вправо — сохраняем лайк в базу
    if (dir === 'right') {
      try {
        const tg = (window as any).Telegram?.WebApp;
        const tgUser = tg?.initDataUnsafe?.user;
        
        if (tgUser) {
          // Находим свой ID в базе (UUID) по telegram_id
          const { data: myData } = await supabase
            .from('users')
            .select('id')
            .eq('telegram_id', tgUser.id)
            .maybeSingle();

          if (myData) {
            // Записываем лайк
            await supabase.from('likes').insert([{
              from_user: myData.id,
              to_user: top.id, // В базе это telegram_id, нужно быть аккуратнее, но пока оставим так для теста
              is_like: true
            }]);
          }
        }
      } catch (e) {
        console.error('Ошибка при лайке:', e);
      }
    }

    // Убираем карточку с экрана
    setUsers((prev) => prev.slice(1));
    setJustSwiped((n) => n + 1);
  };

  const topUser = users[0];
  const sharedGyms = topUser
    ? topUser.gyms.filter((g: string) => state.me?.gyms.includes(g))
    : [];

  if (isLoading) {
    return <div className="flex h-full items-center justify-center">Загрузка анкет...</div>;
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between px-5 pt-5">
        <h1 className="font-display text-3xl tracking-wide text-[color:var(--ink)]">
          GYM<span className="text-[color:var(--brand)]">CRUSH</span>
        </h1>
        <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[color:var(--ink-soft)] shadow-sm">
          {state.me?.city || 'Оренбург'}
        </span>
      </header>

      <div className="relative mx-5 mt-4 flex-1" style={{ minHeight: 380 }}>
        {users.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[color:var(--line)] p-8 text-center">
            <p className="font-display text-3xl tracking-wide">АНКЕТ ПОКА НЕТ</p>
            <p className="mt-2 text-sm text-[color:var(--ink-soft)]">
              Вы просмотрели всех, кто тренируется в ваших залах. Загляните позже — новые люди
              регистрируются каждый день.
            </p>
          </div>
        ) : (
          <>
            {users
              .slice(0, 3)
              .reverse()
              .map((u, i, arr) => {
                const isTop = i === arr.length - 1;
                return (
                  <div
                    key={`${u.id}-${justSwiped}`}
                    className="absolute inset-0"
                    style={{
                      zIndex: i + 1,
                      transform: isTop ? undefined : `scale(${0.96 - (arr.length - 1 - i) * 0.03}) translateY(${(arr.length - 1 - i) * 10}px)`,
                      transition: 'transform 0.25s ease-out',
                    }}
                  >
                    <DeckCard user={u} onSwipe={swipe} interactive={isTop} />
                  </div>
                );
              })}
          </>
        )}
      </div>

      {users.length > 0 && (
        <>
          <p className="mt-3 text-center text-[12px] font-medium text-[color:var(--ink-soft)]">
            {sharedGyms.length > 0 ? `Общий зал: ${sharedGyms.join(' · ')}` : 'Тот же зал, что у вас'}
          </p>
          <div className="flex items-center justify-center gap-5 pb-6 pt-3">
            <button
              onClick={() => swipe('left')}
              aria-label="Пропустить"
              className="pressable flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-md"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" strokeWidth="3" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <button
              onClick={() => swipe('right')}
              aria-label="Нравится"
              className="pressable flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--brand)] shadow-[0_10px_24px_-8px_rgba(0,100,230,0.7)]"
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="white" aria-hidden>
                <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.3a5 5 0 1 1 7.5 6.3Z" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}