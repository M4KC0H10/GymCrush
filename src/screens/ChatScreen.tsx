import { useEffect, useRef, useState } from 'react';
import { getUser, useStore } from '@/store';
import { tg } from '@/lib/tg';

export function ChatScreen() {
  const { state, dispatch } = useStore();
  const user = state.chatWith ? getUser(state.chatWith) : null;
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const messages = user ? (state.chats[user.id] ?? []) : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    const back = tg?.BackButton;
    if (!back || !user) return;
    const close = () => dispatch({ type: 'CLOSE_CHAT' });
    back.show();
    back.onClick(close);
    return () => back.hide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!user) return null;

  const send = () => {
    const t = text.trim();
    if (!t) return;
    dispatch({ type: 'SEND_MESSAGE', userId: user.id, text: t });
    setText('');
  };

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
        <img src={user.photo} alt={user.name} className="h-10 w-10 rounded-xl object-cover object-top" />
        <div>
          <p className="text-[15px] font-bold leading-tight">
            {user.name}, {user.age}
          </p>
          <p className="text-[12px] text-[color:var(--ink-soft)]">
            {user.online ? 'В зале сейчас' : user.gyms[0]}
          </p>
        </div>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4 no-scrollbar">
        {messages.length === 0 && (
          <p className="mt-8 text-center text-[13px] text-[color:var(--ink-soft)]">
            Вы с {user.name} понравились друг другу. Первое сообщение — самое простое: «Привет,
            увидел(а) тебя в зале…»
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
