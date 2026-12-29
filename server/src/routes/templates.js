import { Router } from 'express';
import Activity from '../models/Activity.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { calcDurationMinutes } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

export const ROUTINE_TEMPLATES = [
  {
    id: 'balanced-weekday',
    name: 'Balanced Weekday',
    description: 'Lectures, deep study blocks, breaks, exercise, and solid sleep for steady progress.',
    badge: 'Popular',
    activities: [
      { title: 'Morning Routine & Hydration', category: 'Personal', startTime: '06:30', endTime: '07:15', recurrence: 'weekdays', priority: 'medium' },
      { title: 'Quick Breakfast', category: 'Meal', startTime: '07:15', endTime: '07:45', recurrence: 'weekdays', priority: 'low' },
      { title: 'Morning Concept Review', category: 'Revision', subject: 'Core Subject', startTime: '08:00', endTime: '09:00', recurrence: 'weekdays', priority: 'high' },
      { title: 'Classes & Lectures', category: 'Class', subject: 'University', startTime: '09:30', endTime: '12:30', recurrence: 'weekdays', priority: 'high' },
      { title: 'Lunch & Rest', category: 'Meal', startTime: '12:30', endTime: '13:30', recurrence: 'weekdays', priority: 'low' },
      { title: 'Deep Study Block', category: 'Study', subject: 'Major Course', startTime: '14:00', endTime: '16:00', recurrence: 'weekdays', priority: 'high' },
      { title: 'Walk / Gym Session', category: 'Exercise', startTime: '17:00', endTime: '18:00', recurrence: 'weekdays', priority: 'medium' },
      { title: 'Assignments & Practice', category: 'Assignment', subject: 'Problem Sets', startTime: '19:30', endTime: '21:00', recurrence: 'weekdays', priority: 'high' },
      { title: 'Flashcards & Tomorrow Plan', category: 'Revision', startTime: '21:15', endTime: '21:45', recurrence: 'weekdays', priority: 'medium' },
    ],
  },
  {
    id: 'exam-crunch',
    name: 'Exam Week Sprint',
    description: 'High-focus Pomodoro cycles, active recall, past papers, and restorative breaks.',
    badge: 'Intensive',
    activities: [
      { title: 'High-Yield Active Recall', category: 'Revision', subject: 'Priority Exam', startTime: '07:00', endTime: '09:00', recurrence: 'daily', priority: 'high' },
      { title: 'Break & Snack', category: 'Break', startTime: '09:00', endTime: '09:30', recurrence: 'daily', priority: 'low' },
      { title: 'Past Paper Timed Mock', category: 'Study', subject: 'Priority Exam', startTime: '09:30', endTime: '11:30', recurrence: 'daily', priority: 'high' },
      { title: 'Error Log & Solution Review', category: 'Revision', startTime: '11:30', endTime: '12:30', recurrence: 'daily', priority: 'high' },
      { title: 'Lunch & Short Nap', category: 'Meal', startTime: '12:30', endTime: '14:00', recurrence: 'daily', priority: 'low' },
      { title: 'Weak Topic Deep Dive', category: 'Study', subject: 'Secondary Exam', startTime: '14:00', endTime: '16:30', recurrence: 'daily', priority: 'high' },
      { title: 'Outdoor Stretch & Reset', category: 'Exercise', startTime: '16:30', endTime: '17:15', recurrence: 'daily', priority: 'medium' },
      { title: 'Summary Sheet Review', category: 'Revision', startTime: '19:00', endTime: '20:30', recurrence: 'daily', priority: 'medium' },
    ],
  },
  {
    id: 'weekend-reset',
    name: 'Weekend Catch-Up & Reset',
    description: 'Relaxed morning, weekly catch-up, project work, and prep for Monday.',
    badge: 'Recharge',
    activities: [
      { title: 'Slow Morning & Breakfast', category: 'Meal', startTime: '08:30', endTime: '09:30', recurrence: 'weekends', priority: 'low' },
      { title: 'Weekly Notes Consolidation', category: 'Revision', startTime: '10:00', endTime: '11:30', recurrence: 'weekends', priority: 'medium' },
      { title: 'Semester Project Work', category: 'Assignment', subject: 'Capstone / Lab', startTime: '14:00', endTime: '16:00', recurrence: 'weekends', priority: 'high' },
      { title: 'Fitness or Sport', category: 'Exercise', startTime: '16:30', endTime: '17:30', recurrence: 'weekends', priority: 'medium' },
      { title: 'Plan Next Week Schedule', category: 'Personal', startTime: '19:30', endTime: '20:15', recurrence: 'weekends', priority: 'medium' },
    ],
  },
];

router.get('/', (_req, res) => {
  res.json({ templates: ROUTINE_TEMPLATES });
});

router.post(
  '/:id/apply',
  asyncHandler(async (req, res) => {
    const template = ROUTINE_TEMPLATES.find((t) => t.id === req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found.' });
    }

    const docs = template.activities.map((item) => ({
      user: req.user._id,
      title: item.title,
      category: item.category,
      subject: item.subject || '',
      startTime: item.startTime,
      endTime: item.endTime,
      durationMinutes: calcDurationMinutes(item.startTime, item.endTime),
      recurrence: item.recurrence,
      priority: item.priority,
    }));

    const inserted = await Activity.insertMany(docs);
    res.status(201).json({
      message: `Added ${inserted.length} activities from "${template.name}".`,
      count: inserted.length,
    });
  })
);

export default router;
