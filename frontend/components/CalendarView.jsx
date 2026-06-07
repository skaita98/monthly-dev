'use client';

export default function CalendarView({ monthLogs, onSelectDate }) {
  const today = new Date();

  const logMap = {};
  (monthLogs || []).forEach(log => {
    logMap[log.log_date] = log;
  });

  // June 2026 starts on Monday (day index 0 for Mon-based grid)
  const juneFirstDay = new Date('2026-06-01').getDay(); // 1 = Monday
  const offset = juneFirstDay === 0 ? 6 : juneFirstDay - 1;

  const cells = [];
  for (let i = 0; i < offset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= 30; d++) {
    cells.push(d);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500 font-medium pb-1">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;

          const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
          const cellDate = new Date(dateStr);
          const log = logMap[dateStr];
          const isPast = cellDate < today;
          const isToday = cellDate.toDateString() === today.toDateString();
          const score = log ? log.total_score : 0;

          let bg = 'bg-dark-700 text-gray-500';
          let scoreBadge = null;

          if (isToday) {
            bg = 'bg-dark-500 text-white border border-gold-500/60';
          } else if (isPast) {
            if (log) {
              if (score === 10) bg = 'bg-emerald-600/80 text-white';
              else if (score >= 5) bg = 'bg-gold-500/70 text-dark-900';
              else bg = 'bg-red-700/60 text-white';
            } else {
              bg = 'bg-red-900/30 text-red-500';
            }
          }

          if (log && score > 0) {
            scoreBadge = score;
          }

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={`
                aspect-square rounded-lg flex flex-col items-center justify-center
                text-xs font-bold transition-all duration-150 active:scale-90
                hover:brightness-110 ${bg}
              `}
            >
              <span>{day}</span>
              {scoreBadge !== null && (
                <span className="text-[9px] opacity-80">{scoreBadge}/10</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
