import { useEffect, useState } from 'react';
import { useStore } from '@/store';
import { supabase } from '../supabaseClient';

interface MatchItem {
  id: string;        // telegram_id второго пользователя
  matchId: string;   // UUID мэтча для чата
  name: string;
  age: number;
  photo: string | null;
  lastMessage: string;
}

export function MatchesScreen() {
  const { dispatch } = useStore();
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      const tg = (window as any).Telegram?.WebApp;
      const tgUser = tg?.initDataUnsafe?.user;
      if (!tgUser) {
        setIsLoading(false);
        return;
      }

      try {
        // 1. Мой профиль
        const { data: myData, error: myError } = await supabase
          .from('users')
          .select('id')
          .eq('telegram_id', tgUser.id)
          .maybeSingle();

        if (myError) throw myError;
        if (!myData) {
          setIsLoading(false);
          return;
        }

        // 2. Мои мэтчи
        const { data: matchesData, error: matchError } = await supabase
          .from('matches')
          .select('*')
          .or(`user1.eq.${myData.id},user2.eq.${myData.id}`);

        if (matchError) throw matchError;
        if (!matchesData || matchesData.length === 0) {
          setMatches([]);
          setIsLoading(false);
          return;
        }

        // 3. UUID собеседников
        const otherUuids = matchesData.map((m: any) =>
          m.user1 === myData.id ? m.user2 : m.user1
        );

        // 4. Анкеты собеседников
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('*')
          .in('id', otherUuids);

        if (usersError) throw usersError;

        // 5. Последние сообщения
        const matchIds = matchesData.map((m: any) => m.id);
        const { data: messagesData } = await supabase
          .from('messages')
          .select('*')
          .in('match_id', matchIds)
          .order('created_at', { ascending: true });

        const formatted: MatchItem[] = matchesData
          .map((m: any) => {
            const otherUuid = m.user1 === myData.id ? m.user2 : m.user1;
            const u = usersData?.find((user: any) => user.id === otherUuid);
            if (!u) return null;

            const msgs = (messagesData || []).filter((msg: any) => msg.match_id === m.id);
            const last = msgs[msgs.length - 1];

            return {
              id: String(u.telegram_id),
              matchId: m.id,
              name: u.name || 'Без имени',
              age: u.age || 18,
              photo: u.photo_url || null,
              lastMessage: last ? last.text : `Тренируется: ${u.gym_id || 'в зале'}`,
            };
          })
          .filter((x): x is MatchItem => x !== null);

        setMatches(formatted);
      } catch (err: any) {
        console.error('Ошибка загрузки пар:', err);
        alert('Ошибка загрузки чатов: ' + (err.message || JSON.stringify(err)));
      } finally {
        setIsLoading(false);
      }
    };

    fetchMatches();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center px-5 pt-5">
        <p className="text-sm text-[color:var(--ink-soft)]">Загрузка чатов...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col px-5 pt-5">
      <h1 className="font-display text-3xl tracking-wide">ЧАТЫ</h1>
      {matches.length === 0 ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-[color:var(--line)] p-8 text-center">
          <p className="font-display text-2xl tracking-wide">ВЗАИМНЫХ ПОКА НЕТ</p>
          <p className="mt-2 text-sm text-[color:var(--ink-soft)]">
            Когда лайк окажется взаимным, человек появится здесь — и вы сможете написать друг
            другу до встречи у турника.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {matches.map((u) => (
            <li key={u.matchId}>
              <button
                onClick={() => dispatch({ type: 'OPEN_CHAT', userId: u.id })}
                className="pressable flex w-full items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left shadow-sm"
              >
                {u.photo ? (
                  <img
                    src={u.photo}
                    alt={u.name}
                    className="h-14 w-14 rounded-2xl object-cover object-top"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f1fe] text-xl font-bold text-[color:var(--brand)]">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-bold">
                    {u.name}, {u.age}
                  </span>
                  <span className="block truncate text-[13px] text-[color:var(--ink-soft)]">
                    {u.lastMessage}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}