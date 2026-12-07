import { getUser, useStore } from '@/store';

export function MatchesScreen() {
  const { state, dispatch } = useStore();
  const matches = state.matches.map(getUser).filter(Boolean);

  return (
    <div className="flex h-full flex-col px-5 pt-5">
      <h1 className="font-display text-3xl tracking-wide">ПАРЫ</h1>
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
          {matches.map((u) => {
            const msgs = state.chats[u!.id] ?? [];
            const last = msgs[msgs.length - 1];
            return (
              <li key={u!.id}>
                <button
                  onClick={() => dispatch({ type: 'OPEN_CHAT', userId: u!.id })}
                  className="pressable flex w-full items-center gap-3.5 rounded-2xl bg-white p-3.5 text-left shadow-sm"
                >
                  <img
                    src={u!.photo}
                    alt={u!.name}
                    className="h-14 w-14 rounded-2xl object-cover object-top"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold">
                      {u!.name}, {u!.age}
                    </span>
                    <span className="block truncate text-[13px] text-[color:var(--ink-soft)]">
                      {last ? last.text : `Тренируется: ${u!.gyms[0]}`}
                    </span>
                  </span>
                  {u!.online && <span className="live-dot h-2.5 w-2.5 shrink-0 rounded-full bg-[#4ade80]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
