const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const notificationService = require('../services/notificationService');
const Post = require('../models/Post');

router.get('/', authenticateToken, async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id, isActive: true }).sort({ createdAt: -1 });
    res.json(habits);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, category, frequency, reminderTime, color, icon } = req.body;
    if (!name) return res.status(400).json({ message: 'Habit name required' });
    const habit = new Habit({ userId: req.user._id, name, description, category, frequency, reminderTime, color, icon });
    await habit.save();
    res.status(201).json(habit);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/today', authenticateToken, async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id, isActive: true });
    res.json(habits.map(h => ({ ...h.toObject(), completedToday: h.isCompletedToday() })));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/daily/:date', authenticateToken, async (req, res) => {
  try {
    const date = new Date(req.params.date);
    if (isNaN(date)) return res.status(400).json({ message: 'Invalid date' });
    const habits = await Habit.find({ userId: req.user._id, isActive: true });
    res.json(habits.map(h => ({ ...h.toObject(), completedToday: h.isCompletedForDate(date) })));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/progress', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('level experience streak stars badges categoryProgress');
    res.json(user);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id, isActive: true });
    const user = await User.findById(req.user._id).select('streak experience level stars badges categoryProgress');

    const completedToday = habits.filter(h => h.isCompletedToday()).length;
    const totalCompletions = habits.reduce((s, h) => s + h.completedDates.length, 0);

    // Last 7 days chart data
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
      weekData.push({
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        completed: habits.filter(h => h.isCompletedForDate(d)).length,
        total: habits.length
      });
    }

    // Category breakdown
    const categoryStats = {};
    habits.forEach(h => {
      if (!categoryStats[h.category]) categoryStats[h.category] = { total: 0, completions: 0 };
      categoryStats[h.category].total++;
      categoryStats[h.category].completions += h.completedDates.length;
    });

    res.json({
      totalHabits: habits.length,
      completedToday,
      totalCompletions,
      completionRate: habits.length ? ((completedToday / habits.length) * 100).toFixed(1) : 0,
      currentStreak: user.streak.current,
      longestStreak: user.streak.longest,
      level: user.level,
      experience: user.experience,
      stars: user.stars,
      badges: user.badges,
      categoryProgress: user.categoryProgress,
      weekData,
      categoryStats
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const habit = await Habit.findById(req.params.id);
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    if (habit.userId.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    if (habit.isCompletedToday()) return res.status(400).json({ message: 'Already completed today' });

    const user = await User.findById(req.user._id);
    const prevLevel = user.level;
    const prevStreak = user.streak.current;

    // XP with streak multipliers
    let xp = 10;
    if (user.streak.current >= 100) xp = Math.round(xp * 3);
    else if (user.streak.current >= 30) xp = Math.round(xp * 2);
    else if (user.streak.current >= 7) xp = Math.round(xp * 1.5);
    if (user.categoryProgress[habit.category]?.level >= 5) xp = Math.round(xp * 1.2);

    const today = new Date(); today.setHours(0, 0, 0, 0);
    habit.completedDates.push({ date: today, notes: req.body.notes || '', mood: req.body.mood || 'neutral', xpEarned: xp });
    habit.updateHabitStreak();
    await habit.save();

    await user.updateStreak();
    await user.addXP(xp, habit.category);
    const newBadges = await user.checkAndAwardBadges();

    // Star if all habits done today
    const allHabits = await Habit.find({ userId: req.user._id, isActive: true });
    const allDone = allHabits.every(h => h.isCompletedToday());
    if (allDone) { user.stars += 1; await user.save(); }

    const notifications = [];

    // Level up
    if (user.level > prevLevel) {
      notifications.push({ type: 'level_up', level: user.level });
      setImmediate(() => notificationService.sendLevelUp(user, user.level).catch(() => {}));
      setImmediate(() => Post.create({ user: user._id, type: 'level_up', content: `⚡ Just leveled up to Level ${user.level} on HabitFlow! Consistency wins.`, metadata: { level: user.level } }).catch(() => {}));
    }

    // New badges
    for (const badge of newBadges) {
      notifications.push({ type: 'badge', badge: badge.type });
      setImmediate(() => notificationService.sendBadgeEarned(user, badge.type).catch(() => {}));
      setImmediate(() => Post.create({ user: user._id, type: 'badge_earned', content: `🏅 Just earned the "${badge.type}" badge on HabitFlow!`, metadata: { badgeType: badge.type } }).catch(() => {}));
    }

    // Streak milestones
    const milestones = [7, 14, 21, 30, 50, 100];
    if (milestones.includes(user.streak.current) && user.streak.current !== prevStreak) {
      notifications.push({ type: 'streak', days: user.streak.current });
      setImmediate(() => notificationService.sendStreakMilestone(user, user.streak.current).catch(() => {}));
      setImmediate(() => Post.create({ user: user._id, type: 'streak_milestone', content: `🔥 ${user.streak.current}-day streak! Discipline is my edge.`, metadata: { streakDays: user.streak.current } }).catch(() => {}));
    }

    res.json({
      habit, xpEarned: xp, newBadges, starAwarded: allDone, notifications,
      user: { level: user.level, experience: user.experience, streak: user.streak, stars: user.stars, categoryProgress: user.categoryProgress[habit.category] }
    });
  } catch (e) {
    console.error('Complete habit error:', e);
    res.status(500).json({ message: e.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    ['name', 'description', 'category', 'frequency', 'reminderTime', 'color', 'icon'].forEach(f => {
      if (req.body[f] !== undefined) habit[f] = req.body[f];
    });
    await habit.save();
    res.json(habit);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    habit.isActive = false;
    await habit.save();
    res.json({ message: 'Habit deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
