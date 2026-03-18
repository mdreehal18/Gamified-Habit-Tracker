const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['streak_milestone', 'badge_earned', 'level_up', 'habit_complete', 'challenge_won', 'custom'],
    default: 'custom'
  },
  content: { type: String, required: true, trim: true, maxlength: 500 },
  metadata: {
    streakDays: Number,
    badgeType: String,
    level: Number,
    habitName: String,
    xpEarned: Number
  },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [commentSchema],
  isPublic: { type: Boolean, default: true }
}, { timestamps: true });

postSchema.index({ user: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
