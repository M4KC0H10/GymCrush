import { useEffect, type ReactNode } from 'react';
import { StoreProvider, useStore } from '@/store';
import { initTelegram } from '@/lib/tg';
import { supabase } from './supabaseClient';
import { TabBar } from '@/components/TabBar';
import { MatchModal } from '@/components/MatchModal';
import { Onboarding } from '@/screens/Onboarding';
import { DeckScreen } from '@/screens/DeckScreen';
import { MatchesScreen } from '@/screens/MatchesScreen';
import { LikesScreen } from '@/screens/LikesScreen';
import { ChatScreen } from '@/screens/ChatScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import type { TabKey } from '@/types';

function Shell() {
  const { state } = useStore();

  if (!state.me) return <Onboarding />;

  const screens: Record<TabKey, ReactNode> = {
    deck: <DeckScreen />,
    matches: <MatchesScreen />,
    likes: <LikesScreen />,
    profile: <ProfileScreen />,
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[color:var(--paper)]">
      <main className="flex-1 pb-20">
        {state.chatWith ? <ChatScreen /> : <div key={state.tab} className="tab-panel pop-in h-full">{screens[state.tab]}</div>}
      </main>
      {!state.chatWith && <TabBar />}
      <MatchModal />
    </div>
  );
}

export default function App() {
useEffect(() => {
  // 1. Инициализируем Телеграм (как было у Кими)
  initTelegram();

  // 2. Проверяем/создаем пользователя в базе
  const checkUserInDb = async () => {
    const tg = (window as any).Telegram?.WebApp;
    const tgUser = tg?.initDataUnsafe?.user;

    if (!tgUser) {
      alert("ВНИМАНИЕ: tgUser пустой! Мы не в Телеграме или он не передал данные.");
      return;
    }

    try {
      // Ищем пользователя
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', tgUser.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        console.log("Пользователь найден в базе:", data);
      } else {
        // Создаем нового
        const { error: insertError } = await supabase
          .from('users')
          .insert([{
            telegram_id: tgUser.id,
            name: tgUser.first_name + (tgUser.last_name ? ` ${tgUser.last_name}` : ''),
            photo_url: tgUser.photo_url || null,
          }]);

        if (insertError) throw insertError;
        console.log("Новый пользователь создан в базе!");
      }
    } catch (err: any) {
      alert("ОШИБКА БД (App.tsx): " + JSON.stringify(err));
      console.error("Ошибка БД:", err);
    }
  };

  checkUserInDb();
}, []);
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
