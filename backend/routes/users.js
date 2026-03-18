const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// GET /api/users/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('friends', 'firstName lastName username profileImage level streak');
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// PUT /api/users/profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, bio, profileImage, preferences } = req.body;
    const user = await User.findById(req.user._id);

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (bio !== undefined) user.bio = bio;
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();
    res.json({ message: 'Profile updated', user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/users/notifications
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    res.json(req.user.notifications);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// PUT /api/users/notifications
router.put('/notifications', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.notifications = { ...user.notifications, ...req.body };
    await user.save();
    res.json(user.notifications);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/users/search?q=
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);

    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { firstName: { $regex: q, $options: 'i' } }
      ]
    }).select('firstName lastName username profileImage level streak').limit(20);

    res.json(users);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/users/friend-requests/:userId
router.post('/friend-requests/:userId', authenticateToken, async (req, res) => {
  try {
    const target = await User.findById(req.params.userId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const alreadySent = target.friendRequests.some(
      r => r.from.toString() === req.user._id.toString()
    );
    if (alreadySent) return res.status(400).json({ message: 'Request already sent' });

    const alreadyFriends = req.user.friends.includes(target._id);
    if (alreadyFriends) return res.status(400).json({ message: 'Already friends' });

    target.friendRequests.push({ from: req.user._id });
    await target.save();
    res.json({ message: 'Friend request sent' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// GET /api/users/friend-requests
router.get('/friend-requests', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('friendRequests.from', 'firstName lastName username profileImage level');
    res.json(user.friendRequests.filter(r => r.status === 'pending'));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// PUT /api/users/friend-requests/:requestId — accept or reject
router.put('/friend-requests/:requestId', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' | 'rejected'
    const user = await User.findById(req.user._id);
    const request = user.friendRequests.id(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    request.status = status;

    if (status === 'accepted') {
      user.friends.push(request.from);
      const sender = await User.findById(request.from);
      if (sender && !sender.friends.includes(user._id)) {
        sender.friends.push(user._id);
        await sender.save();
      }
    }

    await user.save();
    res.json({ message: `Request ${status}` });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// DELETE /api/users/friends/:userId
router.delete('/friends/:userId', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const target = await User.findById(req.params.userId);

    user.friends = user.friends.filter(id => id.toString() !== req.params.userId);
    if (target) {
      target.friends = target.friends.filter(id => id.toString() !== req.user._id.toString());
      await target.save();
    }
    await user.save();
    res.json({ message: 'Friend removed' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
