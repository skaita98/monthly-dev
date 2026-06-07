const { Resend } = require('resend');
const supabase = require('../db/supabase');

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function computeCurrentStreak(logs) {
  const sorted = [...logs].sort((a, b) => new Date(b.log_date) - new Date(a.log_date));
  let streak = 0;
  for (const log of sorted) {
    if (log.total_score > 0) streak++;
    else break;
  }
  return streak;
}

function buildHtml(user, streak, score, appUrl) {
  const hasStarted = score > 0;
  const remaining = 10 - score;

  const streakLine = streak > 0
    ? `<p style="text-align:center;color:#f87171;font-size:15px;margin:0 0 8px;">🔥 You have a <strong>${streak}-day streak</strong> — don't break it!</p>`
    : `<p style="text-align:center;color:#888;font-size:15px;margin:0 0 8px;">Start your streak today — every journey begins with day one.</p>`;

  const statusLine = hasStarted
    ? `<p style="text-align:center;color:#aaa;font-size:14px;margin:0 0 24px;">You've done <strong style="color:#f0c040;">${score}/10</strong> habits today. ${remaining} more to go.</p>`
    : `<p style="text-align:center;color:#aaa;font-size:14px;margin:0 0 24px;">You haven't logged any habits yet today.</p>`;

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#0f0f0f;font-family:Arial,sans-serif;color:#e5e5e5;">
  <div style="max-width:480px;margin:0 auto;padding:40px 24px;text-align:center;">

    <p style="color:#f0c040;font-size:24px;font-weight:bold;margin:0 0 4px;">⭐ June Challenge</p>
    <p style="color:#888;font-size:13px;margin:0 0 32px;">Daily Check-in Reminder</p>

    <p style="color:#ccc;font-size:16px;margin:0 0 24px;">Hey ${user.name}, the day's almost over.</p>

    ${streakLine}
    ${statusLine}

    <a href="${appUrl}" style="display:inline-block;background:#f0c040;color:#0f0f0f;padding:14px 36px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:15px;">Log My Habits Now</a>

    <p style="color:#444;font-size:11px;margin-top:40px;">
      June Challenge Tracker &middot; Sent daily at 9pm if you haven't logged yet.
    </p>
  </div>
</body>
</html>`;
}

async function sendDailyReminders() {
  if (!process.env.RESEND_API_KEY) {
    console.log('RESEND_API_KEY not set — skipping daily reminders');
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const today = getTodayString();
  const appUrl = process.env.FRONTEND_URL || '#';

  console.log(`Sending daily reminders for ${today}`);

  const { data: users, error } = await supabase.from('users').select('id, name, email');
  if (error || !users) {
    console.error('Failed to fetch users for daily reminder:', error);
    return;
  }

  for (const user of users) {
    try {
      const { data: todayLog } = await supabase
        .from('daily_logs')
        .select('total_score')
        .eq('user_id', user.id)
        .eq('log_date', today)
        .single();

      // Skip users who completed all habits
      if (todayLog && todayLog.total_score === 10) {
        console.log(`Skipping ${user.email} — perfect day already`);
        continue;
      }

      const score = todayLog ? todayLog.total_score : 0;

      // Fetch recent logs to compute streak
      const { data: recentLogs } = await supabase
        .from('daily_logs')
        .select('log_date, total_score')
        .eq('user_id', user.id)
        .neq('log_date', today)
        .order('log_date', { ascending: false })
        .limit(30);

      const streak = computeCurrentStreak(recentLogs || []);

      await resend.emails.send({
        from: process.env.EMAIL_FROM || 'June Challenge <onboarding@resend.dev>',
        to: user.email,
        subject: streak > 0
          ? `🔥 ${streak}-day streak at risk — log your habits now`
          : `Don't forget to log today — June Challenge`,
        html: buildHtml(user, streak, score, appUrl)
      });

      console.log(`Daily reminder sent to ${user.email} (streak: ${streak}, score: ${score})`);
    } catch (err) {
      console.error(`Failed to send reminder to ${user.email}:`, err.message);
    }
  }
}

module.exports = { sendDailyReminders };
