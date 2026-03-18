const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

// GET /api/social/feed — posts from self + friends
router.get('/feed', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('friends');
    const ids = [...(user.friends || []), req.user._id];

    const posts = await Post.find({ user: { $in: ids }, isPublic: true })
      .populate('user', 'firstName lastName username profileImage level streak')
      .populate('comments.user', 'firstName lastName username profileImage')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(posts);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/social/posts — create post
router.post('/posts', authenticateToken, async (req, res) => {
  try {
    const { content, type, metadata } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Content required' });

    const post = new Post({
      user: req.user._id,
      content: content.trim(),
      type: type || 'custom',
      metadata: metadata || {}
    });
    await post.save();
    await post.populate('user', 'firstName lastName username profileImage level streak');
    res.status(201).json(post);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/social/posts/:id/like — toggle like
router.post('/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const liked = post.likes.includes(req.user._id);
    if (liked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();
    res.json({ likes: post.likes.length, liked: !liked });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// POST /api/social/posts/:id/comments
router.post('/posts/:id/comments', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Content required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ user: req.user._id, content: content.trim() });
    await post.save();
    await post.populate('comments.user', 'firstName lastName username profileImage');
    res.json(post.comments[post.comments.length - 1]);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// DELETE /api/social/posts/:id
router.delete('/posts/:id', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, user: req.user._id });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Auto-share helper (called internally from habits route after completion)
router.shareAchievement = async (userId, type, metadata) => {
  try {
    const messages = {
      streak_milestone: `🔥 ${metadata.streakDays}-day streak! Consistency is my superpower.`,
      badge_earned: `🏅 Just unlocked the "${metadata.badgeType}" badge! Grinding pays off.`,
      level_up: `⚡ Leveled up to Level ${metadata.level}! The journey continues.`,
      habit_complete: `✅ Completed "${metadata.habitName}" and earned ${metadata.xpEarned} XP today!`
    };
    const content = messages[type] || `Just hit a new milestone on HabitFlow! 🎯`;
    await Post.create({ user: userId, type, content, metadata });
  } catch (e) {
    console.error('Auto-share error:', e.message);
  }
};

module.exports = router;
