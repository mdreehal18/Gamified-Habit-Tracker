require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');

const app = express();
const PORT = process.env.PORT || 5002;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://habit-tracker-9d5w.onrender.com',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/habitflow')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => { console.error('❌ MongoDB:', err.message); process.exit(1); });

app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date() }));
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/habits',      require('./routes/habits'));
app.use('/api/users',       require('./routes/users'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/prizes',      require('./routes/prizes'));
app.use('/api/social',      require('./routes/social'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong' });
});

// Cron: every minute check reminder times
const { runDailyReminders } = require('./services/notificationService');
cron.schedule('0 * * * *', () => runDailyReminders().catch(() => {}));

app.listen(PORT, () => console.log(`🚀 HabitFlow API running on port ${PORT}`));
