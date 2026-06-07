'use client';

export default function HabitCard({ habit, checked, onToggle, disabled }) {
  return (
    <button
      onClick={() => !disabled && onToggle(habit.key)}
      disabled={disabled}
      className={`
        w-full flex items-center gap-3 p-4 rounded-xl border transition-all duration-200
        ${checked
          ? 'bg-emerald-900/30 border-emerald-500/60 text-emerald-300'
          : 'bg-dark-700 border-dark-500 text-gray-300 hover:border-gold-500/50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
      `}
    >
      <span className="text-2xl select-none">{habit.icon}</span>
      <span className="flex-1 text-left font-body text-sm font-medium">{habit.label}</span>
      <div className={`
        w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
        transition-all duration-200
        ${checked ? 'border-emerald-400 bg-emerald-400' : 'border-gray-500'}
      `}>
        {checked && (
          <svg className="w-3 h-3 text-dark-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </button>
  );
}
