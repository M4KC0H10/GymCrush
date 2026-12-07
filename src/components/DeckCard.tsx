import { useRef, useState, type PointerEvent } from 'react';
import type { OtherUser } from '@/types';
import { DAY_LABELS, GOAL_LABELS, TIME_LABELS } from '@/types';

interface Props {
  user: OtherUser;
  onSwipe: (dir: 'left' | 'right') => void;
  interactive: boolean;
}

export function DeckCard({ user, onSwipe, interactive }: Props) {
  const [drag, setDrag] = useState({ x: 0, y: 0, rot: 0 });
  const [active, setActive] = useState(false);
  const [flying, setFlying] = useState<'left' | 'right' | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!interactive || flying) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setActive(true);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current || !interactive || flying) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    setDrag({ x: dx, y: dy, rot: dx / 18 });
  };
  const onUp = () => {
    if (!start.current || flying) return;
    const { x } = drag;
    start.current = null;
    setActive(false);
    if (Math.abs(x) > 90) {
      const dir = x > 0 ? 'right' : 'left';
      setFlying(dir);
      setDrag({ x: 0, y: 0, rot: 0 });
      setTimeout(() => onSwipe(dir), 240);
    } else {
      setDrag({ x: 0, y: 0, rot: 0 });
    }
  };

  const likeOpacity = active ? Math.min(1, Math.max(0, drag.x / 90 + 0.4)) : 0;
  const passOpacity = active ? Math.min(1, Math.max(0, -drag.x / 90 + 0.4)) : 0;

  return (
    <div
      className={`absolute inset-0 select-none touch-none ${flying ? (flying === 'right' ? 'fly-right' : 'fly-left') : ''}`}
      style={
        flying
          ? undefined
          : { transform: `translate(${drag.x}px, ${drag.y * 0.6}px) rotate(${drag.rot}deg)`, transition: start.current ? 'none' : 'transform 0.25s ease-out' }
      }
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role={interactive ? 'button' : undefined}
      aria-label={interactive ? `Анкета: ${user.name}, ${user.age}` : undefined}
    >
      <div className="relative h-full w-full overflow-hidden rounded-3xl bg-[color:var(--card)] shadow-[0_18px_40px_-18px_rgba(14,17,22,0.35)]">
        <img
          src={user.photo}
          alt={`${user.name}, ${user.age}`}
          className="absolute inset-0 h-full w-full object-cover object-top"
          draggable={false}
        />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        {/* маркеры свайпа */}
        <div
          className="font-display absolute left-5 top-6 rotate-[-12deg] rounded-lg border-4 border-[#4ade80] px-3 py-0.5 text-3xl tracking-widest text-[#4ade80]"
          style={{ opacity: likeOpacity, transition: 'opacity 0.1s' }}
          aria-hidden
        >
          НРАВИТСЯ
        </div>
        <div
          className="font-display absolute right-5 top-6 rotate-[12deg] rounded-lg border-4 border-[#f87171] px-3 py-0.5 text-3xl tracking-widest text-[#f87171]"
          style={{ opacity: passOpacity, transition: 'opacity 0.1s' }}
          aria-hidden
        >
          МИМО
        </div>

        {user.online && (
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            <span className="live-dot h-2 w-2 rounded-full bg-[#4ade80]" />
            В зале сейчас
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <h2 className="font-display text-4xl leading-none">
            {user.name}, {user.age}
          </h2>
          <p className="mt-2 text-[13px] font-medium text-white/90">
            {user.gyms.join(' · ')}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
              {TIME_LABELS[user.time]}
            </span>
            {user.days.slice(0, 4).map((d) => (
              <span key={d} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                {DAY_LABELS[d]}
              </span>
            ))}
            {user.days.length > 4 && (
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                +{user.days.length - 4}
              </span>
            )}
            <span className="rounded-full bg-[color:var(--brand)] px-2.5 py-1 text-[11px] font-bold">
              {GOAL_LABELS[user.goal]}
            </span>
          </div>
          {user.bio && <p className="mt-3 text-[13px] leading-snug text-white/85">{user.bio}</p>}
        </div>
      </div>
    </div>
  );
}
