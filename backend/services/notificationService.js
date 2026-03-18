const nodemailer = require('nodemailer');
const User = require('../models/User');
const Habit = require('../models/Habit');

// Create transporter
const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD }
  });
};

const sendEmail = async (to, subject, html) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[EMAIL STUB] To: ${to} | Subject: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({ from: `HabitFlow <${process.env.EMAIL_USER}>`, to, subject, html });
  } catch (e) {
    console.error('Email error:', e.message);
  }
};

// Daily reminder email
const sendDailyReminder = async (user) => {
  const habits = await Habit.find({ userId: user._id, isActive: true });
  const completedToday = habits.filter(h => h.isCompletedToday()).length;
  const remaining = habits.length - completedToday;

  if (remaining === 0) return; // All done, no need to nag

  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #f8f6f1; padding: 32px; border-radius: 16px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <div style="font-size: 48px;">⚡</div>
        <h1 style="font-size: 24px; font-weight: 800; color: #1a1714; margin: 8px 0;">HabitFlow Daily Check-in</h1>
      </div>
      <p style="font-size: 16px; color: #4b5563;">Hey ${user.firstName || 'there'} 👋</p>
      <p style="font-size: 15px; color: #6b7280; line-height: 1.6;">
        You have <strong style="color: #2d6be4;">${remaining} habit${remaining > 1 ? 's' : ''}</strong> remaining today.
        ${user.streak.current > 0 ? `Your current streak is <strong style="color: #d97706;">🔥 ${user.streak.current} days</strong> — don't break it!` : 'Start your streak today!'}
      </p>
      <div style="text-align: center; margin: 28px 0;">
        <a href="https://habit-tracker-9d5w.onrender.com/dashboard" style="background: #2d6be4; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px;">
          Complete Today's Habits →
        </a>
      </div>
      <p style="font-size: 12px; color: #9ca3af; text-align: center;">
        You're receiving this because notifications are enabled in your HabitFlow settings.
      </p>
    </div>
  `;

  await sendEmail(user.email, `⚡ ${remaining} habit${remaining > 1 ? 's' : ''} left today — keep your streak!`, html);
};

// Streak milestone email
const sendStreakMilestone = async (user, days) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #fff7ed; padding: 32px; border-radius: 16px;">
      <div style="text-align: center;">
        <div style="font-size: 64px;">🔥</div>
        <h1 style="font-size: 28px; font-weight: 800; color: #1a1714;">${days}-Day Streak!</h1>
        <p style="font-size: 16px; color: #6b7280; line-height: 1.6; margin: 16px 0;">
          Incredible, ${user.firstName || 'there'}! You've maintained your habits for ${days} consecutive days.
          That puts you in the top tier of habit builders.
        </p>
        <a href="https://habit-tracker-9d5w.onrender.com/dashboard" style="background: #d97706; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600;">
          Keep It Going →
        </a>
      </div>
    </div>
  `;
  await sendEmail(user.email, `🔥 ${days}-Day Streak Milestone — You're Unstoppable!`, html);
};

// Level up email
const sendLevelUp = async (user, newLevel) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #eff6ff; padding: 32px; border-radius: 16px;">
      <div style="text-align: center;">
        <div style="font-size: 64px;">⚡</div>
        <h1 style="font-size: 28px; font-weight: 800; color: #1a1714;">Level ${newLevel} Unlocked!</h1>
        <p style="font-size: 16px; color: #6b7280; line-height: 1.6; margin: 16px 0;">
          Congratulations ${user.firstName || 'there'}! Your discipline has leveled you up to <strong>Level ${newLevel}</strong>.
          Keep completing habits to reach the next milestone.
        </p>
        <a href="https://habit-tracker-9d5w.onrender.com/leaderboard" style="background: #2d6be4; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600;">
          Check Leaderboard →
        </a>
      </div>
    </div>
  `;
  await sendEmail(user.email, `⚡ You reached Level ${newLevel} on HabitFlow!`, html);
};

// Badge earned email
const sendBadgeEarned = async (user, badgeType) => {
  const BADGE_NAMES = {
    STREAK_7: '7-Day Streak', STREAK_30: '30-Day Streak', STREAK_100: 'Centurion',
    LEVEL_5: 'Rising Star', LEVEL_10: 'Dedicated', LEVEL_25: 'Elite',
    WEEKLY_CHAMPION: 'Weekly Champion', MONTHLY_CHAMPION: 'Monthly Champion'
  };
  const name = BADGE_NAMES[badgeType] || badgeType;
  const html = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; background: #f5f3ff; padding: 32px; border-radius: 16px;">
      <div style="text-align: center;">
        <div style="font-size: 64px;">🏅</div>
        <h1 style="font-size: 24px; font-weight: 800; color: #1a1714;">New Badge: ${name}</h1>
        <p style="font-size: 15px; color: #6b7280;">Your consistency earned you a new achievement. Check your profile to see it!</p>
        <a href="https://habit-tracker-9d5w.onrender.com/profile" style="background: #7c3aed; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: 600; margin-top: 20px; display: inline-block;">
          View Badges →
        </a>
      </div>
    </div>
  `;
  await sendEmail(user.email, `🏅 New badge unlocked: ${name}!`, html);
};

// Run daily reminders — called by cron
const runDailyReminders = async () => {
  console.log('📧 Running daily reminders...');
  try {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

    const users = await User.find({
      'notifications.enabled': true,
      'notifications.email': true,
      'notifications.reminderTime': currentTime,
      isActive: true
    });

    console.log(`📧 Sending reminders to ${users.length} users`);
    for (const user of users) {
      await sendDailyReminder(user);
    }
  } catch (e) {
    console.error('Daily reminder error:', e.message);
  }
};

module.exports = {
  sendDailyReminder,
  sendStreakMilestone,
  sendLevelUp,
  sendBadgeEarned,
  runDailyReminders
};
