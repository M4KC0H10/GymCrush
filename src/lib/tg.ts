/* Telegram Mini App integration — everything degrades gracefully in a plain browser */

interface TgWebApp {
  ready: () => void;
  expand: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  openTelegramLink?: (url: string) => void;
  MainButton?: { setText: (t: string) => void; show: () => void; hide: () => void };
  BackButton?: { show: () => void; hide: () => void; onClick: (cb: () => void) => void };
  HapticFeedback?: {
    impactOccurred?: (style: string) => void;
    notificationOccurred?: (type: string) => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

export const tg: TgWebApp | null = typeof window !== 'undefined' ? (window.Telegram?.WebApp ?? null) : null;

function applyTelegram() {
  const app = window.Telegram?.WebApp;
  if (!app) return;
  try {
    app.ready();
    app.expand();
    app.setHeaderColor?.('#0064E6');
    app.setBackgroundColor?.('#f5f6f8');
  } catch {
    /* older clients may not support color APIs */
  }
}

let booted = false;

function looksLikeTelegram(): boolean {
  if (window.Telegram?.WebApp) return true;
  try {
    return /telegram/i.test(navigator.userAgent);
  } catch {
    return false;
  }
}

export function initTelegram() {
  if (booted) return;
  booted = true;
  if (window.Telegram?.WebApp) {
    applyTelegram();
    return;
  }
  /* SDK нужен только внутри Telegram WebView; в обычном браузере не трогаем */
  if (!looksLikeTelegram()) return;
  const s = document.createElement('script');
  s.src = 'https://telegram.org/js/telegram-web-app.js';
  s.async = true;
  s.onload = applyTelegram;
  s.onerror = () => {};
  document.head.appendChild(s);
}

export function hapticLight() {
  try {
    tg?.HapticFeedback?.impactOccurred?.('light');
  } catch {
    /* noop */
  }
}

export function shareAppLink(text: string) {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  if (tg?.openTelegramLink) {
    tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(`${text} ${url}`);
  }
}
