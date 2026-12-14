import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/store';
import { tg } from '@/lib/tg';
import { supabase } from '../supabaseClient';

interface MessageItem {
  id: string;
  fromMe: boolean;
  text: string;
  created_at: string;
}

export function ChatScreen() {
  const { state, dispatch } = useStore();
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [otherUser, setOtherUser] = useState<any>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [myId, setMyId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // 1. Загружаем данные о собеседнике, мэтче и сообщениях
  useEffect(() => {
    const loadChat = async () => {
      const currentTgUser = (window as any).Telegram?.WebApp?.initDataUnsafe?.user;
      const otherTgId = state.chatWith ? Number(state.chatWith) : null;

      if (!currentTgUser || !otherTgId) {
        setIsLoading(false);
        return;
      }

      try {
        // Мой профиль в базе
        const { data: myData } = await supabase
          .from('users')
          .select('id')
          .eq('telegram_id', currentTgUser.id)
          .maybeSingle();

        if (!myData) {
          setIsLoading(false);
          return;
        }
        setMyId(myData.id);

        // Профиль собеседника
        const { data: otherData } = await supabase
          .from('users')
          .select('*')
          .eq('telegram_id', otherTgId)
          .maybeSingle();

        if (!otherData) {
          setIsLoading(false);
          return;
        }
        setOtherUser(otherData);

        // Ищем мэтч между нами
        const { data: matchData } = await supabase
          .from('matches')
          .select('*')
          .or(`and(user1.eq.${myData.id},user2.eq.${otherData.id}),and(user1.eq.${otherData.id},user2.eq.${myData.id})`)
          .maybeSingle();

        if (!matchData) {
          setIsLoading(false);
          return;
        }
        setMatchId(matchData.id);

        // Загружаем сообщения этого мэтча
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('match_id', matchData.id)
          .order('created_at', { ascending: true });

        setMessages(
          (msgs || []).map((m: any) => ({
            id: m.id,
            fromMe: m.sender_id === myData.id,
            text: m.text,
            created_at: m.created_at,
          }))
        );
      } catch (err) {
        console.error('Ошибка загрузки чата:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadChat();
  }, [state.chatWith]);

  // 2. Автообновление новых сообщений каждые 3 секунды
  useEffect(() => {
    if (!matchId || !myId) return;

    const interval = setInterval(async () => {
      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('match_id', matchId)
        .order('created_at', { ascending: true });

      if (msgs) {
        setMessages(
          msgs.map((m: any) => ({
            id: m.id,
            fromMe: m.sender_id === myId,
            text: m.text,
            created_at: m.created_at,
          }))
        );
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [matchId, myId]);

  // Скролл вниз при новом сообщении
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Кнопка «Назад» в Telegram
  useEffect(() => {
    const back = tg?.BackButton;
    if (!back || !otherUser) return;
    const close = () => dispatch({ type: 'CLOSE_CHAT' });
    back.show();
    back.onClick(close);
    return () => back.hide();
  }, [otherUser, dispatch]);

  const send = async () => {
    const t = text.trim();
    if (!t || !matchId || !myId) return;

    setText('');

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert([{
          match_id: matchId,
          sender_id: myId,
          text: t,
        }])
        .select()
        .single();

      if (error) throw error;

      setMessages((prev) => [
        ...prev,
        {
          id: data.id,
          fromMe: true,
          text: data.text,
          created_at: data.created_at,
        },
      ]);
    } catch (err) {
      console.error('Ошибка отправки сообщения:', err);
    }
  };

  if (isLoading) {
    return <div className="flex h-full items-center justify-center">Загрузка чата...</div>;
  }

  if (!otherUser) return null;

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-[color:var(--line)] bg-white px-4 py-3">
        <button
          onClick={() => dispatch({ type: 'CLOSE_CHAT' })}
          aria-label="Назад"
          className="pressable flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--paper)]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        {otherUser.photo_url ? (
          <img src={otherUser.photo_url} alt={otherUser.name} className="h-10 w-10 rounded-xl object-cover object-top" />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f1fe] font-bold text-[color:var(--brand)]">
            {otherUser.name?.charAt(0)?.toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-[15px] font-bold leading-tight">
            {otherUser.name}, {otherUser.age}
          </p>
          <p className="text-[12px] text-[color:var(--ink-soft)]">
            {otherUser.gym_id || 'Тот же зал'}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4 no-scrollbar">
        {messages.length === 0 && (
          <p className="mt-8 text-center text-[13px] text-[color:var(--ink-soft)]">
            Вы с {otherUser.name} понравились друг другу. Первое сообщение — самое простое: «Привет, увидел(а) тебя в зале…»
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-snug ${
                m.fromMe ? 'bg-[color:var(--brand)] text-white' : 'bg-white text-[color:var(--ink)] shadow-sm'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div
        className="flex items-center gap-2 border-t border-[color:var(--line)] bg-white px-3 py-2.5"
        style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Сообщение…"
          className="min-w-0 flex-1 rounded-full border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-[15px] outline-none focus:border-[color:var(--brand)]"
        />
        <button
          onClick={send}
          aria-label="Отправить"
          disabled={!text.trim()}
          className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[color:var(--brand)] text-white disabled:opacity-40"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.4 20.4 22 12 3.4 3.6l-.01 6.53L16 12 3.39 13.87z" />
          </svg>
        </button>
      </div>
    </div>
  );
}