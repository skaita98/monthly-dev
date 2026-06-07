const express = require('express');
const supabase = require('../db/supabase');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

function getWeekStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0 = Sun, 1 = Mon
  const diff = day === 0 ? -6 : 1 - day; // shift to Monday
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

router.get('/current', authMiddleware, async (req, res) => {
  const weekStart = getWeekStart();
  const { data, error } = await supabase
    .from('weekly_intentions')
    .select('*')
    .eq('user_id', req.user.userId)
    .eq('week_start', weekStart)
    .single();

  if (error && error.code !== 'PGRST116') {
    return res.status(500).json({ error: 'Failed to fetch intention' });
  }

  res.json({ intention: data || null, weekStart });
});

router.put('/current', authMiddleware, async (req, res) => {
  const { intention } = req.body;
  if (typeof intention !== 'string') {
    return res.status(400).json({ error: 'intention must be a string' });
  }

  const weekStart = getWeekStart();
  const { data, error } = await supabase
    .from('weekly_intentions')
    .upsert(
      { user_id: req.user.userId, week_start: weekStart, intention, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,week_start' }
    )
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: 'Failed to save intention' });
  res.json({ intention: data });
});

module.exports = router;
