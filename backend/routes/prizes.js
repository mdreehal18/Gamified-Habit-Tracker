const express = require('express');
const router = express.Router();
const Prize = require('../models/Prize');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// Seed default prizes if none exist
const seedPrizes = async () => {
  const count = await Prize.countDocuments();
  if (count > 0) return;
  await Prize.insertMany([
    { name: 'First Steps', description: 'Complete your first habit', image: '👟', requirements: { stars: 1 }, rarity: 'common', reward: { xpBonus: 50 } },
    { name: 'Week Warrior', description: 'Maintain a 7-day streak', image: '⚔️', requirements: { streak: 7 }, rarity: 'common', reward: { xpBonus: 100 } },
    { name: 'Star Collector', description: 'Earn 10 stars', image: '⭐', requirements: { stars: 10 }, rarity: 'rare', reward: { xpBonus: 200 } },
    { name: 'Monthly Master', description: 'Maintain a 30-day streak', image: '🏆', requirements: { streak: 30 }, rarity: 'epic', reward: { xpBonus: 500 } },
    { name: 'Level Up Legend', description: 'Reach Level 10', image: '👑', requirements: { level: 10 }, rarity: 'epic', reward: { xpBonus: 300 } },
    { name: 'Diamond Habit', description: 'Earn 50 stars', image: '💎', requirements: { stars: 50 }, rarity: 'legendary', reward: { xpBonus: 1000 } },
    { name: 'Centurion', description: 'Maintain a 100-day streak', image: '🔱', requirements: { streak: 100 }, rarity: 'legendary', reward: { xpBonus: 2000 } },
  ]);
};

// GET /api/prizes — list all with canClaim flag
router.get('/', authenticateToken, async (req, res) => {
  try {
    await seedPrizes();
    const user = await User.findById(req.user._id);
    const prizes = await Prize.find({ isActive: true });

    const claimedIds = (user.prizes || []).map(p => p.prizeId?.toString());

    const result = prizes.map(prize => {
      const meetsStars = user.stars >= prize.requirements.stars;
      const meetsStreak = user.streak.current >= prize.requirements.streak;
      const meetsLevel = user.level >= (prize.requirements.level || 0);
      const meetsBadges = (prize.requirements.badges || []).every(b =>
        user.badges.some(ub => ub.type === b)
      );
      const canClaim = meetsStars && meetsStreak && meetsLevel && meetsBadges;
      const claimed = claimedIds.includes(prize._id.toString());

      return { ...prize.toObject(), canClaim, claimed };
    });

    res.json(result);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/prizes/:id/claim
router.post('/:id/claim', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const prize = await Prize.findById(req.params.id);
    if (!prize) return res.status(404).json({ message: 'Prize not found' });

    const alreadyClaimed = (user.prizes || []).some(p => p.prizeId?.toString() === prize._id.toString());
    if (alreadyClaimed) return res.status(400).json({ message: 'Already claimed' });

    const canClaim =
      user.stars >= prize.requirements.stars &&
      user.streak.current >= prize.requirements.streak &&
      user.level >= (prize.requirements.level || 0);

    if (!canClaim) return res.status(400).json({ message: 'Requirements not met' });

    if (!user.prizes) user.prizes = [];
    user.prizes.push({ prizeId: prize._id, claimedAt: new Date() });

    if (prize.reward.xpBonus) {
      await user.addXP(prize.reward.xpBonus);
    }

    await user.save();
    res.json({ message: 'Prize claimed!', xpBonus: prize.reward.xpBonus });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
