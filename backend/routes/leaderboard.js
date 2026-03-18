const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Challenge = require('../models/Challenge');
const { authenticateToken } = require('../middleware/auth');

// GET /api/leaderboard — global top 50
router.get('/', authenticateToken, async (req, res) => {
  try {
    const users = await User.find({ isActive: true })
      .select('firstName lastName username profileImage level experience streak badges stars')
      .sort({ 'experience.total': -1 })
      .limit(50);
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/leaderboard/friends
router.get('/friends', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('friends');
    const ids = [...user.friends, req.user._id];

    const friends = await User.find({ _id: { $in: ids } })
      .select('firstName lastName username profileImage level experience streak badges stars')
      .sort({ 'experience.total': -1 });
    res.json(friends);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/leaderboard/challenge
router.post('/challenge', authenticateToken, async (req, res) => {
  try {
    const { challengedUserId } = req.body;
    const [me, them] = await Promise.all([
      User.findById(req.user._id).select('experience'),
      User.findById(challengedUserId).select('experience')
    ]);
    if (!them) return res.status(404).json({ message: 'User not found' });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);

    const challenge = new Challenge({
      challenger: req.user._id,
      challenged: challengedUserId,
      endDate,
      challengerStartXP: me.experience.total,
      challengedStartXP: them.experience.total,
      status: 'active'
    });
    await challenge.save();
    res.status(201).json(challenge);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/leaderboard/challenges
router.get('/challenges', authenticateToken, async (req, res) => {
  try {
    const challenges = await Challenge.find({
      $or: [{ challenger: req.user._id }, { challenged: req.user._id }],
      status: 'active'
    })
      .populate('challenger', 'firstName lastName username profileImage experience')
      .populate('challenged', 'firstName lastName username profileImage experience');
    res.json(challenges);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
