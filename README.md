# DailyFlip — Student Daily Routine & Activity Tracker (MERN Stack)

**DailyFlip** is a full-stack **MERN** (MongoDB, Express, React, Node.js) web application built specifically for students to plan their daily routine, flip completed blocks, run Pomodoro study sessions, track assignments and exams, build habit streaks, and review weekly analytics.

## Features

- **Today Dashboard**: Daily progress ring, greeting, study goal progress, active streak, quick-check daily habits, upcoming deadlines, and Today's Flip schedule.
- **Daily Routine Builder**: Create, edit, delete, filter, and search time-blocked activities across student categories (`Study`, `Class`, `Assignment`, `Revision`, `Break`, `Exercise`, `Meal`, `Personal`, `Sleep`). Supports `daily`, `weekdays`, `weekends`, `custom` days, or `once` recurrence with per-day completion history.
- **One-Click Student Templates**: Start quickly with *Balanced Weekday*, *Exam Week Sprint*, or *Weekend Catch-Up & Reset*.
- **Focus / Pomodoro Timer**: Circular timer with Pomodoro (25/5), Deep Focus (50/10), and Sprint (15/3) modes, gentle completion chime, subject tagging, and automatic session logging to MongoDB.
- **Assignments & Exam Countdowns**: Track homework, exams, projects, quizzes, and readings with priority labels, status filters, estimated time, and live days-left/overdue badges.
- **Habits & Streak Tracker**: Interactive 7-day habit grid with automatic current and best streak tracking.
- **Weekly Analytics**: 7-day study minutes vs. goal bar chart, completion rate chart, category breakdown, top subjects, and mood trend.
- **Daily Reflection Journal**: End-of-day mood & energy check-in, wins, challenges, and tomorrow's top priority.
- **Authentication & Preferences**: JWT auth with bcrypt password hashing, student profile (major, academic level, daily study goal, wake/sleep schedule), plus **Light & Dark mode**.

## Tech Stack

- **MongoDB + Mongoose** (`backend/src/models/`)
- **Express.js** REST API (`backend/src/routes/`)
- **React 18 + Vite + React Router** (`frontend/src/`)
- **Node.js** ES Modules

## Project Structure

```
DailyFlip/
├── package.json              # Root runner scripts (concurrently)
├── backend/
│   ├── .env.example          # Environment config template
│   ├── package.json
│   └── src/
│       ├── index.js          # Express entry point
│       ├── config/db.js
│       ├── middleware/       # JWT auth & error handling
│       ├── models/           # User, Activity, Task, Habit, FocusSession, Journal
│       ├── routes/           # auth, activities, tasks, habits, focus, journals, analytics, templates
│       └── utils/dates.js
└── frontend/
    ├── index.html
    ├── vite.config.js        # Proxies /api -> http://localhost:5001
    ├── package.json
    └── src/
        ├── App.jsx
        ├── index.css         # Light/Dark design tokens & responsive layout
        ├── api/client.js
        ├── context/          # AuthContext, ThemeContext, ToastContext
        ├── components/       # Layout, Modal, ProgressRing, ActivityCard, ActivityFormModal
        └── pages/            # Auth, Dashboard, Routine, Focus, Tasks, Habits, Analytics, Journal, Settings
```

## Prerequisites

1. **Node.js** (v18+ or v20+ LTS recommended) — [nodejs.org](https://nodejs.org)
2. **MongoDB** — either:
   - Local MongoDB Community Server running at `mongodb://127.0.0.1:27017/dailyflip`, **or**
   - A free **MongoDB Atlas** cluster connection string.

## Setup & Run

1. **Install dependencies** (root, backend, and frontend):
   ```bash
   npm install
   npm run install:all
   ```

2. **Configure environment variables**:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` and set your `MONGODB_URI` and a strong `JWT_SECRET`.

3. **Start both backend and frontend in dev mode**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5001` (health check: `http://localhost:5001/api/health`)

You can also run each folder independently:
```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

## Production Build

```bash
npm run build
```

## Key API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a student account |
| `POST` | `/api/auth/login` | Log in and receive JWT |
| `GET` | `/api/auth/me` | Fetch current profile |
| `PUT` | `/api/auth/profile` | Update profile, goals, and sleep times |
| `GET` | `/api/activities?date=YYYY-MM-DD` | Get activities applying to a date |
| `POST` | `/api/activities` | Create routine activity |
| `PUT` | `/api/activities/:id` | Update routine activity |
| `PATCH` | `/api/activities/:id/toggle` | Toggle completion ("flip") for a date |
| `DELETE` | `/api/activities/:id` | Delete activity |
| `GET/POST` | `/api/templates`, `/api/templates/:id/apply` | List & apply student templates |
| `GET/POST/PUT/DELETE` | `/api/tasks` | Manage assignments & exams |
| `GET/POST/PATCH/DELETE` | `/api/habits` | Manage habits & streaks |
| `GET/POST/DELETE` | `/api/focus` | Log & list focus/Pomodoro sessions |
| `GET/PUT` | `/api/journals` | Daily reflection & mood check-in |
| `GET` | `/api/analytics?date=YYYY-MM-DD` | Weekly stats, charts & streaks |
