import { Router } from 'express';
import FocusSession from '../models/FocusSession.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { formatDateISO, isValidDateISO } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const sessions = await FocusSession.find({ user: req.user._id })
      .sort({ completedAt: -1 })
      .limit(limit)
      .populate('activity', 'title category');

    const today = formatDateISO();
    const todaySessions = await FocusSession.find({ user: req.user._id, date: today }).select('durationMinutes');
    const todayMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

    res.json({ sessions, todayMinutes });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { activityId, subject, mode, durationMinutes, date, note } = req.body;
    const mins = Number(durationMinutes);
    if (!mins || mins < 1 || mins > 360) {
      return res.status(400).json({ message: 'Duration must be between 1 and 360 minutes.' });
    }

    const session = await FocusSession.create({
      user: req.user._id,
      activity: activityId || null,
      subject: subject ? String(subject).trim() : 'General Study',
      mode: mode || 'pomodoro',
      durationMinutes: Math.round(mins),
      date: isValidDateISO(date) ? date : formatDateISO(),
      note: note ? String(note).trim() : '',
    });

    res.status(201).json({ session });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const session = await FocusSession.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!session) {
      return res.status(404).json({ message: 'Focus session not found.' });
    }
    res.json({ message: 'Session deleted.' });
  })
);

export default router;
