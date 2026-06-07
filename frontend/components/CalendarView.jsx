'use client';

import { useState } from 'react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function scoreToColor(score, hasLog, isFuture) {
  if (isFuture) return { bg: '#1a1a1a', text: '#444' };
  if (!hasLog || score === 0) return { bg: '#1f1f1f', text: '#555' };
  if (score <= 2)  return { bg: '#431407', text: '#fb923c' };
  if (score <= 4)  return { bg: '#713f12', text: '#fbbf24' };
  if (score <= 6)  return { bg: '#854d0e', text: '#fde68a' };
  if (score <= 8)  return { bg: '#a16207', text: '#fef08a' };
  if (score === 9) return { bg: '#c07a00', text: '#fff' };
  return { bg: '#16a34a', text: '#fff' }; // perfect: 10
}

export default function CalendarView({ monthLogs, onSelectDate }) {
  const [hovered, setHovered] = useState(null);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const logMap = {};
  (monthLogs || []).forEach(log => { logMap[log.log_date] = log; });

  // June 2026 starts on Monday — offset = 0
  const juneFirstDay = new Date('2026-06-01').getDay();
  const offset = juneFirstDay === 0 ? 6 : juneFirstDay - 1;

  const cells = Array(offset).fill(null);
  for (let d = 1; d <= 30; d++) cells.push(d);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-gold-500 text-lg font-semibold">June 2026</h2>
        <span className="text-xs text-gray-500 font-body">30-day challenge</span>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {DAYS.map(d => (
          <div key={d} className="text-[10px] text-gray-600 font-medium pb-1">{d}</div>
        ))}
      </div>

      {/* Heatmap grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;

          const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
          const cellDate = new Date(dateStr);
          const isToday = cellDate.getTime() === today.getTime();
          const isFuture = cellDate > today;
          const log = logMap[dateStr];
          const score = log ? log.total_score : 0;
          const hasLog = Boolean(log);
          const { bg, text } = scoreToColor(score, hasLog, isFuture && !isToday);

          return (
            <button
              key={dateStr}
              onClick={() => !isFuture && onSelectDate(dateStr)}
              onMouseEnter={() => setHovered(dateStr)}
              onMouseLeave={() => setHovered(null)}
              disabled={isFuture && !isToday}
              className="relative aspect-square rounded-md flex flex-col items-center justify-center transition-all duration-150 active:scale-90"
              style={{
                backgroundColor: bg,
                outline: isToday ? '2px solid #f0c040' : hovered === dateStr ? '1px solid #555' : 'none',
                outlineOffset: '1px',
                cursor: isFuture && !isToday ? 'default' : 'pointer',
              }}
            >
              <span className="text-[11px] font-bold leading-none" style={{ color: text }}>
                {day}
              </span>
              {hasLog && score > 0 && (
                <span className="text-[9px] leading-none mt-0.5 opacity-80" style={{ color: text }}>
                  {score}/10
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 pt-1">
        <span className="text-[10px] text-gray-600">Less</span>
        {[
          { bg: '#1f1f1f', label: '0' },
          { bg: '#431407', label: '1–2' },
          { bg: '#854d0e', label: '4–6' },
          { bg: '#c07a00', label: '7–9' },
          { bg: '#16a34a', label: '10' },
        ].map(({ bg, label }) => (
          <div
            key={label}
            title={label}
            className="w-4 h-4 rounded-sm flex-shrink-0"
            style={{ backgroundColor: bg }}
          />
        ))}
        <span className="text-[10px] text-gray-600">More</span>

        <div className="ml-auto flex gap-3 text-[10px] text-gray-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ backgroundColor: '#16a34a' }} />
            Perfect
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm inline-block border border-yellow-500/60" style={{ backgroundColor: 'transparent' }} />
            Today
          </span>
        </div>
      </div>

      {/* Stats summary */}
      <HeatmapSummary logs={monthLogs || []} today={today} />
    </div>
  );
}

function HeatmapSummary({ logs, today }) {
  const past = logs.filter(l => new Date(l.log_date) <= today);
  const perfect = past.filter(l => l.total_score === 10).length;
  const logged = past.filter(l => l.total_score > 0).length;
  const avg = logged > 0
    ? Math.round(past.reduce((s, l) => s + l.total_score, 0) / logged)
    : 0;

  return (
    <div className="grid grid-cols-3 gap-2 pt-1">
      {[
        { label: 'Days logged', value: logged },
        { label: 'Perfect days', value: perfect },
        { label: 'Avg score', value: `${avg}/10` },
      ].map(({ label, value }) => (
        <div key={label} className="bg-dark-700 rounded-xl p-3 border border-dark-500 text-center">
          <div className="text-lg font-bold text-gold-500 font-heading">{value}</div>
          <div className="text-[10px] text-gray-500 font-body mt-0.5">{label}</div>
        </div>
      ))}
    </div>
  );
}
