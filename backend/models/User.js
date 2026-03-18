const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String },
  firstName: { type: String, trim: true, default: '' },
  lastName: { type: String, trim: true, default: '' },
  username: { type: String, unique: true, trim: true },
  profileImage: { type: String, default: '' },
  bio: { type: String, trim: true, default: '' },

  streak: {
    current: { type: Number, default: 0 },
    longest: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: null }
  },

  level: { type: Number, default: 1 },
  experience: {
    current: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    nextLevel: { type: Number, default: 100 }
  },

  stars: { type: Number, default: 0 },

  categoryProgress: {
    health:       { xp: { type: Number, default: 0 }, level: { type: Number, default: 1 } },
    fitness:      { xp: { type: Number, default: 0 }, level: { type: Number, default: 1 } },
    learning:     { xp: { type: Number, default: 0 }, level: { type: Number, default: 1 } },
    productivity: { xp: { type: Number, default: 0 }, level: { type: Number, default: 1 } },
    mindfulness:  { xp: { type: Number, default: 0 }, level: { type: Number, default: 1 } },
    other:        { xp: { type: Number, default: 0 }, level: { type: Number, default: 1 } }
  },

  badges: [{
    type: {
      type: String,
      enum: [
        'STREAK_7', 'STREAK_30', 'STREAK_100',
        'WEEKLY_CHAMPION', 'MONTHLY_CHAMPION',
        'LEVEL_5', 'LEVEL_10', 'LEVEL_25',
        'PERFECT_WEEK', 'EARLY_BIRD', 'CENTURION'
      ]
    },
    awardedAt: { type: Date, default: Date.now }
  }],

  friends: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  friendRequests: [{
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
  }],

  notifications: {
    enabled: { type: Boolean, default: true },
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: false },
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
    reminderTime: { type: String, default: '09:00' }
  },

  preferences: {
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' }
  },

  lastActive: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// ─── Indexes ──────────────────────────────────────────────────────────────────
userSchema.index({ 'streak.current': -1 });
userSchema.index({ 'experience.total': -1 });

// ─── Virtuals ─────────────────────────────────────────────────────────────────
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`.trim();
});

// ─── Pre-save hook ────────────────────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  if (this.password && this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  if (!this.username) {
    this.username = this.email.split('@')[0] + '_' + Math.floor(Math.random() * 9999);
  }
  next();
});

// ─── Methods ──────────────────────────────────────────────────────────────────
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.calculateNextLevelXP = function () {
  return Math.floor(100 * Math.pow(1.5, this.level - 1));
};

// Single, correct addXP method
userSchema.methods.addXP = async function (xp, category) {
  this.experience.current += xp;
  this.experience.total += xp;

  // Update category progress
  if (category && this.categoryProgress[category]) {
    this.categoryProgress[category].xp += xp;
    const catLevel = Math.floor(this.categoryProgress[category].xp / 100) + 1;
    this.categoryProgress[category].level = Math.max(this.categoryProgress[category].level, catLevel);
  }

  // Level up loop
  while (this.experience.current >= this.experience.nextLevel) {
    this.experience.current -= this.experience.nextLevel;
    this.level += 1;
    this.experience.nextLevel = this.calculateNextLevelXP();
  }

  await this.save();
  return this;
};

// Fixed streak update using date-only comparison (no month-boundary bug)
userSchema.methods.updateStreak = async function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!this.streak.lastUpdated) {
    this.streak.current = 1;
    this.streak.longest = 1;
    this.streak.lastUpdated = today;
    await this.save();
    return this;
  }

  const last = new Date(this.streak.lastUpdated);
  last.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return this; // already updated today
  if (diffDays === 1) {
    this.streak.current += 1;
    this.streak.longest = Math.max(this.streak.longest, this.streak.current);
  } else {
    this.streak.current = 1; // streak broken
  }

  this.streak.lastUpdated = today;
  await this.save();
  return this;
};

userSchema.methods.checkAndAwardBadges = async function () {
  const newBadges = [];
  const hasBadge = (type) => this.badges.some(b => b.type === type);

  const streakMilestones = [
    { days: 7, type: 'STREAK_7' },
    { days: 30, type: 'STREAK_30' },
    { days: 100, type: 'STREAK_100' }
  ];
  for (const m of streakMilestones) {
    if (this.streak.current >= m.days && !hasBadge(m.type)) {
      newBadges.push({ type: m.type });
    }
  }

  const levelMilestones = [
    { lvl: 5, type: 'LEVEL_5' },
    { lvl: 10, type: 'LEVEL_10' },
    { lvl: 25, type: 'LEVEL_25' }
  ];
  for (const m of levelMilestones) {
    if (this.level >= m.lvl && !hasBadge(m.type)) {
      newBadges.push({ type: m.type });
    }
  }

  if (newBadges.length > 0) {
    this.badges.push(...newBadges);
    await this.save();
  }
  return newBadges;
};

module.exports = mongoose.model('User', userSchema);
