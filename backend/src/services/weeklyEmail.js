const { Resend } = require('resend');
const supabase = require('../db/supabase');

const HABIT_FIELDS = [
  { key: 'prayers', label: '5 Prayers' },
  { key: 'water_only', label: 'Water only' },
  { key: 'no_junk_food', label: 'No junk food' },
  { key: 'sleep_ok', label: '7–8h sleep' },
  { key: 'gym', label: 'Gym' },
  { key: 'steps_10k', label: '10k steps' },
  { key: 'sadaqa', label: 'Sadaqa' },
  { key: 'no_phone_meals', label: 'No phone at meals' },
  { key: 'outside_20min', label: '20min outside' },
  { key: 'grateful', label: 'Grateful' }
];

function getLastWeekRange() {
  const today = new Date();
  const end = new Date(today);
  end.setDate(today.getDate() - 1);
  const start = new Date(end);
  start.setDate(end.getDate() - 6);
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
    label: `${start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
  };
}

function motivationText(pct) {
  if (pct >= 90) return 'Exceptional week. You are unstoppable.';
  if (pct >= 70) return 'Strong week. Keep this momentum going.';
  if (pct >= 50) return 'Solid effort. Push harder next week.';
  return 'Every day is a new chance. Get back on track.';
}

function buildHtml(user, logs, weekLabel) {
  const totalPossible = logs.length * 10;
  const totalDone = logs.reduce((sum, l) => sum + (l.total_score || 0), 0);
  const pct = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

  const habitStats = HABIT_FIELDS.map(h => ({
    label: h.label,
    count: logs.filter(l => l[h.key]).length,
    total: logs.length
  })).sort((a, b) => b.count - a.count);

  const habitRows = habitStats.map((h, i) => {
    const prefix = i === 0 ? '🏆 ' : i === habitStats.length - 1 ? '⚠️ ' : '&nbsp;&nbsp;&nbsp;';
    const color = i === 0 ? '#4ade80' : i === habitStats.length - 1 ? '#f87171' : '#cccccc';
    return `
      <tr>
        <td style="padding:8px 0;color:${color};font-size:14px;border-bottom:1px solid #222;">${prefix}${h.label}</td>
        <td style="padding:8px 0;color:#f0c040;font-size:14px;font-weight:bold;text-align:right;border-bottom:1px solid #222;">${h.count}/${h.total}</td>
      </tr>`;
  }).join('');

  const appUrl = process.env.FRONTEND_URL || '#';

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#0f0f0f;font-family:Arial,sans-serif;color:#e5e5e5;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">

    <div style="text-align:center;margin-bottom:32px;">
      <p style="color:#f0c040;font-size:26px;font-weight:bold;margin:0;">⭐ June Challenge</p>
      <p style="color:#888;font-size:13px;margin:6px 0 0;">Weekly Summary &middot; ${weekLabel}</p>
    </div>

    <p style="color:#ccc;margin-bottom:24px;">Hi ${user.name},</p>

    <div style="background:#1a1a1a;border:1px solid #333;border-radius:12px;padding:24px;margin-bottom:16px;text-align:center;">
      <div style="font-size:52px;font-weight:bold;color:#f0c040;">${pct}%</div>
      <div style="color:#888;font-size:13px;margin-top:4px;">${totalDone} / ${totalPossible} habits &middot; ${logs.length} day${logs.length !== 1 ? 's' : ''} logged</div>
    </div>

    <div style="background:#1a1a1a;border:1px solid #333;border-radius:12px;padding:20px;margin-bottom:16px;">
      <p style="color:#f0c040;font-size:15px;font-weight:bold;margin:0 0 12px;">This Week's Habits</p>
      <table style="width:100%;border-collapse:collapse;">${habitRows}</table>
    </div>

    <div style="text-align:center;color:#f0c040;font-style:italic;font-size:15px;padding:20px 0;">
      &ldquo;${motivationText(pct)}&rdquo;
    </div>

    <div style="text-align:center;margin-top:24px;">
      <a href="${appUrl}" style="background:#f0c040;color:#0f0f0f;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px;">Open App</a>
    </div>

    <p style="text-align:center;color:#444;font-size:11px;margin-top:32px;">
      June Challenge Tracker &middot; You're receiving this because you're on a mission.
    </p>
  </div>
</body>
</html>`;
}

async function sendWeeklySummaries() {
  if (!process.env.RESEND_API_KEY) {
    console.log('RESEND_API_KEY not set — skipping weekly emails');
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { startDate, endDate, label } = getLastWeekRange();

  console.log(`Sending weekly summaries for ${label}`);

  const { data: users, error } = await supabase.from('users').select('id, name, email');
  if (error || !users) {
    console.error('Failed to fetch users:', error);
    return;
  }

  for (const user of users) {
    try {
      const { data: logs } = await supabase
        .from('daily_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('log_date', startDate)
        .lte('log_date', endDate);

      if (!logs || logs.length === 0) {
        console.log(`Skipping ${user.email} — no logs this week`);
        continue;
      }

      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'June Challenge <onboarding@resend.dev>',
        to: user.email,
        subject: `Your week in review — June Challenge 🔥`,
        html: buildHtml(user, logs, label)
      });

      console.log(`Weekly email sent to ${user.email}`);
    } catch (err) {
      console.error(`Failed to send to ${user.email}:`, err.message);
    }
  }
}

module.exports = { sendWeeklySummaries };
