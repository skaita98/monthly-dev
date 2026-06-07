'use client';

import { useState, useEffect, useCallback } from 'react';
import { statsApi } from '../lib/api';
import ProgressBar from './ProgressBar';
import AnalyticsView from './AnalyticsView';

export default function StatsView({ monthLogs }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(() => {
    setLoading(true);
    setError(null);
    statsApi.getStats()
      .then(data => setStats(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-red-400 text-sm font-body text-center px-4">{error}</p>
        <button
          onClick={fetchStats}
          className="px-5 py-2 bg-gold-500 text-dark-900 text-sm font-semibold rounded-xl active:scale-95 transition-all"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    { label: 'Days Logged', value: stats.days_logged, icon: '📅' },
    { label: 'Perfect Days', value: stats.perfect_days, icon: '🏆' },
    { label: 'Current Streak', value: `${stats.current_streak} 🔥`, icon: '' },
    { label: 'Best Streak', value: `${stats.best_streak} 🔥`, icon: '' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        {statCards.map(card => (
          <div key={card.label} className="bg-dark-700 rounded-xl p-4 border border-dark-500">
            <div className="text-2xl font-heading text-gold-500 font-bold">
              {card.icon} {card.value}
            </div>
            <div className="text-xs text-gray-400 mt-1 font-body">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="font-heading text-gold-500 text-lg">Habit Breakdown</h3>
        {stats.habit_breakdown.map(habit => (
          <div key={habit.key} className="bg-dark-700 rounded-xl p-3 border border-dark-500">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-200 font-body">{habit.label}</span>
              <span className="text-xs text-gray-400">{habit.percentage}%</span>
            </div>
            <ProgressBar
              value={habit.days_completed}
              max={stats.days_logged || 1}
            />
            <div className="flex items-center gap-3 mt-2">
              {habit.current_streak > 0 && (
                <span className="text-xs font-semibold text-orange-400 font-body">
                  🔥 {habit.current_streak} day{habit.current_streak !== 1 ? 's' : ''} streak
                </span>
              )}
              {habit.best_streak > 1 && (
                <span className="text-xs text-gray-500 font-body">
                  Best: {habit.best_streak}
                </span>
              )}
              {habit.current_streak === 0 && habit.best_streak <= 1 && (
                <span className="text-xs text-gray-600 font-body">No streak yet</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-dark-600 pt-6">
        <AnalyticsView logs={monthLogs || []} />
      </div>
    </div>
  );
}
