'use client';

export default function StreakBanner({ streak }) {
  if (!streak || streak === 0) return null;

  return (
    <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gold-500/10 border border-gold-500/30">
      <span className="text-2xl">🔥</span>
      <span className="font-heading text-gold-500 text-lg font-semibold">
        {streak} day{streak !== 1 ? 's' : ''} streak
      </span>
    </div>
  );
}
