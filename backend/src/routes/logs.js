const express = require('express');
const supabase = require('../db/supabase');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const HABIT_FIELDS = [
  'prayers', 'water_only', 'no_junk_food', 'sleep_ok',
  'gym', 'steps_10k', 'sadaqa', 'no_phone_meals',
  'outside_20min', 'grateful'
];

function computeTotalScore(data) {
  return HABIT_FIELDS.reduce((sum, field) => sum + (data[field] ? 1 : 0), 0);
}

router.get('/month/:year/:month', authMiddleware, async (req, res) => {
  const { year, month } = req.params;
  const userId = req.user.userId;

  const paddedMonth = String(month).padStart(2, '0');
  const startDate = `${year}-${paddedMonth}-01`;
  const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
  const endDate = `${year}-${paddedMonth}-${String(lastDay).padStart(2, '0')}`;

  try {
    const { data, error } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('log_date', startDate)
      .lte('log_date', endDate)
      .order('log_date', { ascending: true });

    if (error) {
      console.error('Month logs error:', error);
      return res.status(500).json({ error: 'Failed to fetch logs' });
    }

    res.json({ logs: data || [] });
  } catch (err) {
    console.error('Month logs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:date', authMiddleware, async (req, res) => {
  const { date } = req.params;
  const userId = req.user.userId;

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
  }

  try {
    let { data, error } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('log_date', date)
      .single();

    if (error && error.code === 'PGRST116') {
      const { data: newLog, error: insertError } = await supabase
        .from('daily_logs')
        .insert([{ user_id: userId, log_date: date }])
        .select('*')
        .single();

      if (insertError) {
        console.error('Create log error:', insertError);
        return res.status(500).json({ error: 'Failed to create log' });
      }
      data = newLog;
    } else if (error) {
      console.error('Get log error:', error);
      return res.status(500).json({ error: 'Failed to fetch log' });
    }

    res.json({ log: data });
  } catch (err) {
    console.error('Get log error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:date', authMiddleware, async (req, res) => {
  const { date } = req.params;
  const userId = req.user.userId;

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
  }

  const updates = {};
  HABIT_FIELDS.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = Boolean(req.body[field]);
    }
  });
  if (req.body.gratitude_note !== undefined) {
    updates.gratitude_note = req.body.gratitude_note;
  }

  const { data: existingLog } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('log_date', date)
    .single();

  const merged = { ...(existingLog || {}), ...updates };
  const total_score = computeTotalScore(merged);

  try {
    const { data, error } = await supabase
      .from('daily_logs')
      .upsert(
        {
          user_id: userId,
          log_date: date,
          ...updates,
          total_score,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id,log_date' }
      )
      .select('*')
      .single();

    if (error) {
      console.error('Upsert log error:', error);
      return res.status(500).json({ error: 'Failed to update log' });
    }

    res.json({ log: data });
  } catch (err) {
    console.error('Update log error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
