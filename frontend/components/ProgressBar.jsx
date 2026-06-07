'use client';

export default function ProgressBar({ value, max = 10, label, colorOverride }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;

  let barColor = colorOverride;
  if (!barColor) {
    if (pct >= 70) barColor = 'bg-emerald-400';
    else if (pct >= 40) barColor = 'bg-gold-500';
    else barColor = 'bg-red-500';
  }

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs mb-1 text-gray-400">
          <span>{label}</span>
          <span>{value}/{max}</span>
        </div>
      )}
      <div className="w-full bg-dark-600 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
