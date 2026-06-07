const express = require('express');
const supabase = require('../db/supabase');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const HABIT_FIELDS = [
  { key: 'prayers', label: '5 Prayers a day' },
  { key: 'water_only', label: 'Water only' },
  { key: 'no_junk_food', label: 'No junk food' },
  { key: 'sleep_ok', label: '7–8 hours sleep' },
  { key: 'gym', label: 'Gym 4x/week' },
  { key: 'steps_10k', label: '10k steps daily' },
  { key: 'sadaqa', label: 'Sadaqa once a week' },
  { key: 'no_phone_meals', label: 'No phone during meals' },
  { key: 'outside_20min', label: '20 min outside' },
  { key: 'grateful', label: 'Be grateful' }
];

function computeHabitStreak(logs, habitKey) {
  if (!logs || logs.length === 0) return { currentStreak: 0, bestStreak: 0 };

  const sorted = [...logs].sort((a, b) => new Date(a.log_date) - new Date(b.log_date));

  let bestStreak = 0;
  let tempStreak = 0;
  for (const log of sorted) {
    if (log[habitKey]) {
      tempStreak++;
      if (tempStreak > bestStreak) bestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  let currentStreak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i][habitKey]) {
      currentStreak++;
    } else {
      break;
    }
  }

  return { currentStreak, bestStreak };
}

function computeStreaks(logs) {
  const sortedLogs = [...logs].sort((a, b) => new Date(a.log_date) - new Date(b.log_date));

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedLogs.length; i++) {
    const log = sortedLogs[i];
    const isPerfect = log.total_score === 10;

    if (isPerfect) {
      tempStreak++;
      if (tempStreak > bestStreak) bestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  const recentLogs = sortedLogs.filter(l => {
    const d = new Date(l.log_date);
    return d <= today;
  });

  for (let i = recentLogs.length - 1; i >= 0; i--) {
    if (recentLogs[i].total_score === 10) {
      currentStreak++;
    } else {
      break;
    }
  }

  return { currentStreak, bestStreak };
}

router.get('/', authMiddleware, async (req, res) => {
  const userId = req.user.userId;

  try {
    const { data: logs, error } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', userId)
      .order('log_date', { ascending: true });

    if (error) {
      console.error('Stats fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch stats' });
    }

    if (!logs || logs.length === 0) {
      return res.json({
        total_checks: 0,
        perfect_days: 0,
        current_streak: 0,
        best_streak: 0,
        days_logged: 0,
        habit_breakdown: HABIT_FIELDS.map(h => ({
          key: h.key,
          label: h.label,
          days_completed: 0,
          percentage: 0
        }))
      });
    }

    const total_checks = logs.reduce((sum, log) => sum + (log.total_score || 0), 0);
    const perfect_days = logs.filter(log => log.total_score === 10).length;
    const days_logged = logs.length;
    const { currentStreak, bestStreak } = computeStreaks(logs);

    const habit_breakdown = HABIT_FIELDS.map(habit => {
      const days_completed = logs.filter(log => log[habit.key] === true).length;
      const percentage = days_logged > 0 ? Math.round((days_completed / days_logged) * 100) : 0;
      const { currentStreak, bestStreak } = computeHabitStreak(logs, habit.key);
      return {
        key: habit.key,
        label: habit.label,
        days_completed,
        percentage,
        current_streak: currentStreak,
        best_streak: bestStreak
      };
    }).sort((a, b) => b.days_completed - a.days_completed);

    res.json({
      total_checks,
      perfect_days,
      current_streak: currentStreak,
      best_streak: bestStreak,
      days_logged,
      habit_breakdown
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
