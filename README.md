# HabitFlow - Gamified Habit Tracker v2.0

## Quick Start

### Backend
```bash
cd backend && npm install
cp .env.example .env   # set MONGODB_URI and JWT_SECRET
npm run dev            # runs on port 5002
```

### Frontend
```bash
cd frontend && npm install
npm run dev            # runs on port 5173
```

## Key Fixes from v1
- Single User model (removed UserProfile duplicate)
- Fixed XP level-up bug (wrong field reference)
- Fixed streak month-boundary bug (diffDays calc)
- Removed Clerk - now self-contained JWT auth
- Single habit route file (removed habitRoutes.js duplicate)
- All routes properly authenticated
- Fixed Community page (removed missing 'interests' field refs)
- Route ordering fixed (profile before :clerkId)
- all issues are fixed.
