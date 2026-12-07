export type Gender = 'male' | 'female';
export type TimeSlot = 'morning' | 'day' | 'evening';
export type Goal = 'date' | 'buddy' | 'both';

export const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type DayKey = (typeof DAY_KEYS)[number];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Пн',
  tue: 'Вт',
  wed: 'Ср',
  thu: 'Чт',
  fri: 'Пт',
  sat: 'Сб',
  sun: 'Вс',
};

export const TIME_LABELS: Record<TimeSlot, string> = {
  morning: 'Утро · 6–11',
  day: 'День · 11–17',
  evening: 'Вечер · 17–23',
};

export const GOAL_LABELS: Record<Goal, string> = {
  date: 'Свидания',
  buddy: 'Партнёр по тренировкам',
  both: 'И то, и другое',
};

export interface Me {
  name: string;
  age: number;
  gender: Gender;
  city: string;
  gyms: string[];
  days: DayKey[];
  time: TimeSlot;
  goal: Goal;
  bio: string;
  photo: string | null;
}

export interface OtherUser {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  city: string;
  gyms: string[];
  days: DayKey[];
  time: TimeSlot;
  goal: Goal;
  bio: string;
  photo: string;
  likedMe: boolean;
  online: boolean;
}

export interface ChatMessage {
  id: string;
  fromMe: boolean;
  text: string;
  ts: number;
}

export type TabKey = 'deck' | 'matches' | 'likes' | 'profile';

export interface AppState {
  me: Me | null;
  tab: TabKey;
  seen: string[];
  matches: string[];
  likesSent: string[];
  chats: Record<string, ChatMessage[]>;
  chatWith: string | null;
  lastMatch: string | null;
  premium: boolean;
}
