import { Router } from 'express';
import Habit from '../models/Habit.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { computeStreak, formatDateISO, isValidDateISO } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

function enrichHabit(habitDoc, referenceDate) {
  const obj = habitDoc.toObject();
  const streak = computeStreak(obj.completedDates, referenceDate);
  return {
    ...obj,
    currentStreak: streak.current,
    bestStreak: streak.best,
  };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const refDate = isValidDateISO(req.query.date) ? req.query.date : formatDateISO();
    const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: 1 });
    res.json({ habits: habits.map((h) => enrichHabit(h, refDate)) });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, category, color, targetPerWeek } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Habit name is required.' });
    }

    const habit = await Habit.create({
      user: req.user._id,
      name: String(name).trim(),
      category: category || 'Study',
      color: color || '#4f46e5',
      targetPerWeek: targetPerWeek ? Number(targetPerWeek) : 7,
    });

    res.status(201).json({ habit: enrichHabit(habit, formatDateISO()) });
  })
);

router.patch(
  '/:id/toggle',
  asyncHandler(async (req, res) => {
    const targetDate = isValidDateISO(req.body.date) ? req.body.date : formatDateISO();
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    const idx = habit.completedDates.indexOf(targetDate);
    if (idx === -1) {
      habit.completedDates.push(targetDate);
    } else {
      habit.completedDates.splice(idx, 1);
    }

    await habit.save();
    res.json({ habit: enrichHabit(habit, formatDateISO()) });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' });
    }
    res.json({ message: 'Habit deleted.' });
  })
);

export default router;
