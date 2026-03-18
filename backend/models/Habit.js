const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    enum: ['health', 'fitness', 'learning', 'productivity', 'mindfulness', 'other'],
    default: 'other'
  },
  frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
  color: { type: String, default: '#4F46E5' },
  icon: { type: String, default: '⭐' },
  reminderTime: {
    type: String,
    validate: {
      validator: v => !v || /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v),
      message: 'Invalid time format. Use HH:MM'
    }
  },
  streak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: null }
  },
  completedDates: [{
    date: { type: Date, required: true },
    notes: { type: String, default: '' },
    mood: { type: String, enum: ['great', 'good', 'neutral', 'bad'], default: 'neutral' },
    xpEarned: { type: Number, default: 10 }
  }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

habitSchema.index({ userId: 1, isActive: 1 });
habitSchema.index({ userId: 1, category: 1 });

// Check if completed today
habitSchema.methods.isCompletedToday = function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return this.completedDates.some(c => {
    const d = new Date(c.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === today.getTime();
  });
};

// Check if completed for a specific date
habitSchema.methods.isCompletedForDate = function (date) {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return this.completedDates.some(c => {
    const d = new Date(c.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === target.getTime();
  });
};

// Update habit streak
habitSchema.methods.updateHabitStreak = function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!this.streak.lastUpdated) {
    this.streak.current = 1;
    this.streak.longest = 1;
    this.streak.lastUpdated = today;
    return;
  }

  const last = new Date(this.streak.lastUpdated);
  last.setHours(0, 0, 0, 0);
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    this.streak.current += 1;
    this.streak.longest = Math.max(this.streak.longest, this.streak.current);
  } else if (diffDays > 1) {
    this.streak.current = 1;
  }
  this.streak.lastUpdated = today;
};

module.exports = mongoose.model('Habit', habitSchema);
