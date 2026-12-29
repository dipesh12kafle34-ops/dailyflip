import { Router } from 'express';
import Journal from '../models/Journal.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { formatDateISO, isValidDateISO } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (req.query.date) {
      const targetDate = isValidDateISO(req.query.date) ? req.query.date : formatDateISO();
      const entry = await Journal.findOne({ user: req.user._id, date: targetDate });
      return res.json({ entry });
    }

    const entries = await Journal.find({ user: req.user._id }).sort({ date: -1 }).limit(30);
    res.json({ entries });
  })
);

router.put(
  '/:date',
  asyncHandler(async (req, res) => {
    const date = req.params.date;
    if (!isValidDateISO(date)) {
      return res.status(400).json({ message: 'Date must use YYYY-MM-DD format.' });
    }

    const { mood, energy, wins, challenges, tomorrowFocus } = req.body;
    const entry = await Journal.findOneAndUpdate(
      { user: req.user._id, date },
      {
        user: req.user._id,
        date,
        mood: Number(mood) || 3,
        energy: Number(energy) || 3,
        wins: wins ? String(wins).trim() : '',
        challenges: challenges ? String(challenges).trim() : '',
        tomorrowFocus: tomorrowFocus ? String(tomorrowFocus).trim() : '',
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ entry });
  })
);

export default router;
