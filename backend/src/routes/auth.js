import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    major: user.major,
    yearLevel: user.yearLevel,
    dailyStudyGoalMinutes: user.dailyStudyGoalMinutes,
    wakeTime: user.wakeTime,
    sleepTime: user.sleepTime,
    createdAt: user.createdAt,
  };
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, major, yearLevel, dailyStudyGoalMinutes } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      major: major ? String(major).trim() : 'General Studies',
      yearLevel: yearLevel ? String(yearLevel).trim() : 'Undergraduate',
      dailyStudyGoalMinutes: dailyStudyGoalMinutes ? Number(dailyStudyGoalMinutes) : 240,
    });

    const token = signToken(user._id);
    res.status(201).json({ token, user: serializeUser(user) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.json({ token, user: serializeUser(user) });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: serializeUser(req.user) });
  })
);

router.put(
  '/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const allowed = ['name', 'major', 'yearLevel', 'dailyStudyGoalMinutes', 'wakeTime', 'sleepTime'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ user: serializeUser(user) });
  })
);

export default router;
