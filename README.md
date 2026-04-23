# HabitFlow 🎯
A gamified habit tracker to build streaks, earn XP, and level up your daily routines.

🔗 **Live Demo:** [habit-tracker-4.vercel.app](https://habit-tracker-4.vercel.app/)

## Tech Stack
- **Frontend:** React + Vite (port 5173)
- **Backend:** Node.js + Express + MongoDB (port 5002)
- **Auth:** Self-contained JWT (no third-party auth)

## Getting Started

**Backend**
```bash
cd backend
npm install
cp .env.example .env   # set MONGODB_URI and JWT_SECRET
npm run dev
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

## Features
- Track daily habits with streak counters
- XP and level-up system for completing habits
- Community page for social accountability
- JWT-based authentication

## License
MIT
