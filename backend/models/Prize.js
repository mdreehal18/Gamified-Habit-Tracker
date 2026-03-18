const mongoose = require('mongoose');

const prizeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '🎁' },
  type: { type: String, enum: ['badge', 'title', 'theme', 'bonus_xp'], default: 'badge' },
  requirements: {
    stars: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    level: { type: Number, default: 0 },
    badges: [{ type: String }]
  },
  reward: {
    xpBonus: { type: Number, default: 0 },
    title: { type: String },
    badgeType: { type: String }
  },
  isActive: { type: Boolean, default: true },
  rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' }
}, { timestamps: true });

module.exports = mongoose.model('Prize', prizeSchema);
