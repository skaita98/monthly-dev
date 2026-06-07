'use client';

export default function DayStrip({ monthLogs, selectedDate, onSelectDate }) {
  const today = new Date();
  const juneStart = new Date('2026-06-01');

  const logMap = {};
  (monthLogs || []).forEach(log => {
    logMap[log.log_date] = log;
  });

  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date('2026-06-01');
    d.setDate(i + 1);
    const dateStr = d.toISOString().split('T')[0];
    const log = logMap[dateStr];
    const isPast = d < today;
    const isToday = d.toDateString() === today.toDateString();
    const score = log ? log.total_score : 0;

    let colorClass = 'bg-dark-600 text-gray-500';
    if (isToday) colorClass = 'bg-dark-500 text-white border border-gold-500/60';
    else if (isPast && log) {
      if (score === 10) colorClass = 'bg-emerald-600 text-white';
      else if (score >= 5) colorClass = 'bg-gold-500/80 text-dark-900';
      else colorClass = 'bg-red-600/70 text-white';
    } else if (isPast && !log) {
      colorClass = 'bg-red-900/40 text-red-400';
    }

    const isSelected = selectedDate === dateStr;
    if (isSelected) colorClass += ' ring-2 ring-gold-400';

    return { dateStr, dayNum: i + 1, colorClass, score, isPast, isToday };
  });

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 px-1 scrollbar-thin scrollbar-thumb-dark-500">
      {days.map(({ dateStr, dayNum, colorClass }) => (
        <button
          key={dateStr}
          onClick={() => onSelectDate(dateStr)}
          className={`
            flex-shrink-0 w-9 h-9 rounded-lg text-xs font-bold
            transition-all duration-150 active:scale-90
            ${colorClass}
          `}
        >
          {dayNum}
        </button>
      ))}
    </div>
  );
}
