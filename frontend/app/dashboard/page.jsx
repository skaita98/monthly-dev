'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { useLogs, useMonthLogs } from '../../hooks/useLogs';
import { logsApi } from '../../lib/api';
import HabitCard from '../../components/HabitCard';
import DayStrip from '../../components/DayStrip';
import CalendarView from '../../components/CalendarView';
import StatsView from '../../components/StatsView';
import GratitudeNote from '../../components/GratitudeNote';
import StreakBanner from '../../components/StreakBanner';
import ProgressBar from '../../components/ProgressBar';
import WeeklyIntention from '../../components/WeeklyIntention';

const HABITS = [
  { key: 'prayers', icon: '🕌', label: '5 Prayers a day' },
  { key: 'water_only', icon: '💧', label: 'Water only (no sugary drinks)' },
  { key: 'no_junk_food', icon: '🥗', label: 'No junk food' },
  { key: 'sleep_ok', icon: '😴', label: '7–8 hours sleep' },
  { key: 'gym', icon: '🏋️', label: 'Gym 4x per week' },
  { key: 'steps_10k', icon: '👟', label: '10k steps daily' },
  { key: 'sadaqa', icon: '🤲', label: 'Sadaqa once a week' },
  { key: 'no_phone_meals', icon: '📵', label: 'No phone during meals' },
  { key: 'outside_20min', icon: '🌤️', label: '20 min outside daily' },
  { key: 'grateful', icon: '✨', label: 'Be grateful' }
];

const QUOTES = [
  'The secret of your future is hidden in your daily routine.',
  'Small habits, massive results. Trust the process.',
  'Discipline is choosing between what you want now and what you want most.',
  'Every action you take is a vote for the person you want to become.',
  'Success is the sum of small efforts repeated day in and day out.',
  'The only way to do great work is to love what you do.',
  'Your habits will determine your future.',
  'Be consistent. Be patient. Be grateful.'
];

function getTodayString() {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

function getDayNumber(dateStr) {
  const start = new Date('2026-06-01');
  const current = new Date(dateStr);
  const diff = Math.floor((current - start) / (1000 * 60 * 60 * 24)) + 1;
  return diff >= 1 && diff <= 30 ? diff : null;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState('today');
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [toggling, setToggling] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  const { log, setLog, loading: logLoading, updateLog } = useLogs(selectedDate);
  const { logs: monthLogs } = useMonthLogs(2026, 6);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [authLoading, user, router]);

  // Pre-warm the backend so Stats tab doesn't cold-start fail
  useEffect(() => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    fetch(`${API_URL}/health`).catch(() => {});
  }, []);

  const totalScore = log?.total_score;
  useEffect(() => {
    if (totalScore === 10) {
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [totalScore]);

  async function handleToggle(habitKey) {
    if (!log || toggling) return;
    setToggling(true);
    const newValue = !log[habitKey];
    const optimisticLog = { ...log, [habitKey]: newValue };

    const newScore = HABITS.reduce((sum, h) => sum + (optimisticLog[h.key] ? 1 : 0), 0);
    optimisticLog.total_score = newScore;
    setLog(optimisticLog);

    try {
      await logsApi.updateLog(selectedDate, { [habitKey]: newValue });
    } catch {
      setLog(log);
    } finally {
      setToggling(false);
    }
  }

  async function handleGratitudeSave(text) {
    if (!log) return;
    await logsApi.updateLog(selectedDate, { gratitude_note: text });
  }

  function handleSelectDate(date) {
    setSelectedDate(date);
    setTab('today');
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const dayNum = getDayNumber(selectedDate);
  const score = log ? log.total_score : 0;
  const isToday = selectedDate === getTodayString();

  return (
    <div className="min-h-screen bg-dark-900">
      {showCelebration && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark-900/95 backdrop-blur"
          onClick={() => setShowCelebration(false)}
        >
          <div className="text-8xl mb-6 animate-bounce">🏆</div>
          <h2 className="font-heading text-4xl text-gold-500 font-bold text-center px-8">
            Perfect Day!
          </h2>
          <p className="text-gray-400 mt-3 font-body text-center px-8">
            All 10 habits completed. Absolutely outstanding!
          </p>
          <p className="text-gray-600 mt-8 text-sm font-body">Tap to continue</p>
        </div>
      )}

      <div className="max-w-lg mx-auto min-h-screen md:border-x md:border-dark-600/60 pb-8">
      <div className="sticky top-0 z-10 bg-dark-900/95 backdrop-blur border-b border-dark-600">
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-heading text-2xl text-gold-500 font-semibold">
                June Challenge
              </h1>
              <p className="text-xs text-gray-500 font-body">
                {user.name} · {dayNum ? `Day ${dayNum}/30` : 'Outside June'}
              </p>
            </div>
            <button
              onClick={() => { import('../../lib/auth').then(m => m.logout()); }}
              className="text-xs text-gray-500 hover:text-gray-300 font-body transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="flex border-t border-dark-600">
          {[
            { key: 'today', label: 'Today' },
            { key: 'calendar', label: 'Calendar' },
            { key: 'stats', label: 'Stats' }
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`
                flex-1 py-3 text-sm font-medium font-body transition-colors
                ${tab === t.key
                  ? 'text-gold-500 border-b-2 border-gold-500'
                  : 'text-gray-500 hover:text-gray-300'
                }
              `}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5">
        {tab === 'today' && (
          <>
            <div className="bg-dark-800 rounded-xl p-4 border border-dark-600">
              <p className="text-xs text-gold-500/70 font-body italic text-center">
                &ldquo;{quote}&rdquo;
              </p>
            </div>

            <WeeklyIntention />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-300 font-body">
                  {score}/10 habits
                </span>
                <span className="text-sm text-gold-500 font-body font-semibold">
                  {isToday ? 'Today' : selectedDate}
                </span>
              </div>
              <ProgressBar value={score} max={10} colorOverride={score === 10 ? 'bg-emerald-400' : null} />
            </div>

            <DayStrip
              monthLogs={monthLogs}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            {logLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {HABITS.map(habit => (
                    <HabitCard
                      key={habit.key}
                      habit={habit}
                      checked={log ? Boolean(log[habit.key]) : false}
                      onToggle={handleToggle}
                      disabled={toggling}
                    />
                  ))}
                </div>

                <GratitudeNote
                  value={log ? log.gratitude_note : ''}
                  onSave={handleGratitudeSave}
                  disabled={!log}
                />
              </>
            )}
          </>
        )}

        {tab === 'calendar' && (
          <CalendarView monthLogs={monthLogs} onSelectDate={handleSelectDate} />
        )}

        {tab === 'stats' && (
          <StatsView monthLogs={monthLogs} />
        )}
      </div>
      </div>
    </div>
  );
}
