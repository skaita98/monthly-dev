'use client';

const HABITS = [
  { key: 'prayers',       label: '5 Prayers',        icon: '🕌' },
  { key: 'water_only',    label: 'Water only',        icon: '💧' },
  { key: 'no_junk_food',  label: 'No junk food',      icon: '🥗' },
  { key: 'sleep_ok',      label: 'Sleep',             icon: '😴' },
  { key: 'gym',           label: 'Gym',               icon: '🏋️' },
  { key: 'steps_10k',     label: '10k steps',         icon: '👟' },
  { key: 'sadaqa',        label: 'Sadaqa',            icon: '🤲' },
  { key: 'no_phone_meals',label: 'No phone at meals', icon: '📵' },
  { key: 'outside_20min', label: '20min outside',     icon: '🌤️' },
  { key: 'grateful',      label: 'Grateful',          icon: '✨' },
];

function dateStr(d) {
  return d.toISOString().split('T')[0];
}

function barColor(score) {
  if (score === null) return 'bg-dark-600';
  if (score === 10)   return 'bg-emerald-500';
  if (score >= 7)     return 'bg-gold-500';
  if (score >= 4)     return 'bg-amber-700';
  return 'bg-red-800';
}

export default function AnalyticsView({ logs }) {
  if (!logs || logs.length === 0) {
    return (
      <p className="text-center text-gray-600 text-sm font-body py-8">
        Log some habits to unlock analytics.
      </p>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const logMap = {};
  logs.forEach(l => { logMap[l.log_date] = l; });

  // Past logged days only
  const past = logs.filter(l => new Date(l.log_date) <= today);

  // ── Sparkline: last 14 calendar days ──────────────────────────────
  const spark = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (13 - i));
    const ds = dateStr(d);
    return { ds, score: logMap[ds]?.total_score ?? null };
  });

  // ── Week buckets ───────────────────────────────────────────────────
  const thisWeekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    return dateStr(d);
  });
  const lastWeekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (i + 7));
    return dateStr(d);
  });

  const habitTrends = HABITS.map(h => {
    const thisCount = thisWeekDates.filter(ds => logMap[ds]?.[h.key]).length;
    const lastCount = lastWeekDates.filter(ds => logMap[ds]?.[h.key]).length;
    const thisPct  = Math.round((thisCount / 7) * 100);
    const lastPct  = Math.round((lastCount / 7) * 100);
    return { ...h, thisPct, lastPct, diff: thisPct - lastPct };
  }).sort((a, b) => b.thisPct - a.thisPct);

  // ── Overall per-habit completion ───────────────────────────────────
  const habitStats = HABITS.map(h => ({
    ...h,
    pct: past.length > 0
      ? Math.round(past.filter(l => l[h.key]).length / past.length * 100)
      : 0,
  })).sort((a, b) => b.pct - a.pct);

  const best     = habitStats[0];
  const worst    = habitStats[habitStats.length - 1];
  const improved = [...habitTrends].sort((a, b) => b.diff - a.diff)[0];
  const declined = [...habitTrends].sort((a, b) => a.diff - b.diff)[0];

  const daysElapsed  = Math.min(30, Math.max(1, Math.floor((today - new Date('2026-06-01')) / 86400000) + 1));
  const daysLogged   = past.filter(l => l.total_score > 0).length;
  const consistency  = Math.round((daysLogged / daysElapsed) * 100);

  return (
    <div className="space-y-6">

      {/* ── Insights ─────────────────────────────────────────────── */}
      <section>
        <h3 className="font-heading text-gold-500 text-lg mb-3">Insights</h3>
        <div className="grid grid-cols-2 gap-2">
          <Insight icon="🏆" label="Strongest habit"  value={best.label}     sub={`${best.pct}% completed`}       color="text-emerald-400" />
          <Insight icon="⚠️"  label="Needs focus"      value={worst.label}    sub={`${worst.pct}% completed`}      color="text-red-400"     />
          {improved.diff > 0 && (
            <Insight icon="📈" label="Most improved"   value={improved.label} sub={`+${improved.diff}% this week`} color="text-green-400"   />
          )}
          {declined.diff < 0 && (
            <Insight icon="📉" label="Declining"       value={declined.label} sub={`${declined.diff}% this week`}  color="text-orange-400"  />
          )}
          <Insight icon="🎯" label="Consistency"       value={`${consistency}%`} sub={`${daysLogged}/${daysElapsed} days logged`} color="text-gold-500" />
        </div>
      </section>

      {/* ── Score sparkline ───────────────────────────────────────── */}
      <section>
        <h3 className="font-heading text-gold-500 text-lg mb-3">Score Trend</h3>
        <div className="bg-dark-700 rounded-xl p-4 border border-dark-500">
          <div className="flex items-end gap-1 h-16">
            {spark.map(({ ds, score }) => (
              <div key={ds} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-full rounded-sm transition-all duration-300 ${barColor(score)}`}
                  style={{ height: score !== null ? `${Math.max(6, score * 10)}%` : '6%' }}
                />
              </div>
            ))}
          </div>
          {/* score labels on last bar */}
          <div className="flex justify-between mt-2 px-0.5">
            <span className="text-[10px] text-gray-600">14d ago</span>
            <span className="text-[10px] text-gray-600">Today</span>
          </div>
          {/* legend */}
          <div className="flex gap-3 mt-3 flex-wrap">
            {[
              { color: 'bg-emerald-500', label: 'Perfect (10)' },
              { color: 'bg-gold-500',    label: '7–9' },
              { color: 'bg-amber-700',   label: '4–6' },
              { color: 'bg-red-800',     label: '1–3' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1">
                <div className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${color}`} />
                <span className="text-[10px] text-gray-500">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Week-over-week per habit ──────────────────────────────── */}
      <section>
        <h3 className="font-heading text-gold-500 text-lg mb-1">This Week vs Last Week</h3>
        <p className="text-[11px] text-gray-600 font-body mb-3">Last week → This week</p>
        <div className="space-y-2">
          {habitTrends.map(h => {
            const arrow      = h.diff > 0 ? '↑' : h.diff < 0 ? '↓' : '→';
            const arrowColor = h.diff > 0 ? 'text-emerald-400' : h.diff < 0 ? 'text-red-400' : 'text-gray-500';
            const barFill    = h.diff >= 0 ? 'bg-gold-500' : 'bg-red-500';
            return (
              <div key={h.key} className="bg-dark-700 rounded-xl px-3 py-3 border border-dark-500">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-200 font-body">{h.icon} {h.label}</span>
                  <div className="flex items-center gap-2 text-sm font-body">
                    <span className="text-gray-500">{h.lastPct}%</span>
                    <span className={`font-bold text-base leading-none ${arrowColor}`}>{arrow}</span>
                    <span className="text-gray-100 font-semibold w-8 text-right">{h.thisPct}%</span>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <div className="flex-1 bg-dark-600 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-gray-500 transition-all" style={{ width: `${h.lastPct}%` }} />
                  </div>
                  <div className="flex-1 bg-dark-600 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full transition-all ${barFill}`} style={{ width: `${h.thisPct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}

function Insight({ icon, label, value, sub, color }) {
  return (
    <div className="bg-dark-700 rounded-xl p-3 border border-dark-500">
      <div className="text-xl leading-none">{icon}</div>
      <div className="text-[10px] text-gray-500 font-body mt-1.5">{label}</div>
      <div className={`text-sm font-semibold font-body mt-0.5 leading-snug ${color}`}>{value}</div>
      <div className="text-[10px] text-gray-500 font-body">{sub}</div>
    </div>
  );
}
