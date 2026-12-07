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
    
    // Если мы не в Телеграме, ничего не делаем (чтобы не было ошибок в браузере)
    if (!tgUser) return; 

    try {
      // Ищем пользователя по его Telegram ID
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', tgUser.id)
        .single();

      if (data) {
        console.log("Пользователь найден в базе:", data);
      } else {
        // Если не нашли — создаем нового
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
    } catch (err) {
      console.error("Ошибка БД:", err);
    }
  };

  checkUserInDb();
}, []);
    return (
    <>
      {/* ВРЕМЕННАЯ КНОПКА ДЛЯ ТЕСТА */}
      <button 
        onClick={async () => {
          alert('Кнопка нажата! Пробуем записать в базу...');
          const { data, error } = await supabase.from('users').insert([{
            telegram_id: 999999999, // Тестовый ID
            name: 'Тестовый Пользователь',
            age: 99,
            city: 'Тестоград'
          }]).select();
          
          if (error) {
            alert('ОШИБКА БАЗЫ: ' + JSON.stringify(error));
          } else {
            alert('УСПЕХ! Данные добавлены!');
          }
        }}
        style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999, background: 'red', color: 'white', padding: '20px', fontSize: '20px', width: '100%', textAlign: 'center' }}
      >
        ТЕСТ БАЗЫ ДАННЫХ
      </button>

      <StoreProvider>
        <Shell />
      </StoreProvider>
    </>
  );
}
