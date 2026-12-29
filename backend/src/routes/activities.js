import { Router } from 'express';
import Activity from '../models/Activity.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import {
  activityAppliesOnDate,
  calcDurationMinutes,
  formatDateISO,
  isValidDateISO,
} from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

function formatActivityForDate(doc, dateStr) {
  const obj = doc.toObject();
  return {
    ...obj,
    completed: dateStr ? (obj.completedDates || []).includes(dateStr) : false,
  };
}

// Get activities for a specific date (or all active templates when ?all=true)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { date, all, category } = req.query;
    const filter = { user: req.user._id, isArchived: false };
    if (category && category !== 'All') filter.category = category;

    const activities = await Activity.find(filter).sort({ startTime: 1, createdAt: 1 });

    if (all === 'true') {
      return res.json({ activities: activities.map((a) => formatActivityForDate(a, null)) });
    }

    const targetDate = isValidDateISO(date) ? date : formatDateISO();
    const daily = activities
      .filter((a) => activityAppliesOnDate(a, targetDate))
      .map((a) => formatActivityForDate(a, targetDate));

    res.json({ date: targetDate, activities: daily });
  })
);

// Create a new routine activity
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const {
      title,
      description,
      category,
      subject,
      startTime,
      endTime,
      priority,
      recurrence,
      daysOfWeek,
      date,
      startDate,
    } = req.body;

    if (!title || !startTime || !endTime) {
      return res.status(400).json({ message: 'Title, start time, and end time are required.' });
    }

    const durationMinutes = calcDurationMinutes(startTime, endTime);
    const effectiveRecurrence = recurrence || 'daily';
    const effectiveDate = isValidDateISO(date) ? date : formatDateISO();

    const activity = await Activity.create({
      user: req.user._id,
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      category: category || 'Study',
      subject: subject ? String(subject).trim() : '',
      startTime,
      endTime,
      durationMinutes,
      priority: priority || 'medium',
      recurrence: effectiveRecurrence,
      daysOfWeek: Array.isArray(daysOfWeek) ? daysOfWeek.map(Number) : [],
      date: effectiveRecurrence === 'once' ? effectiveDate : '',
      startDate:
        effectiveRecurrence === 'once'
          ? ''
          : isValidDateISO(startDate)
            ? startDate
            : '',
    });

    res.status(201).json({ activity: formatActivityForDate(activity, effectiveDate) });
  })
);

// Update an activity
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const activity = await Activity.findOne({ _id: req.params.id, user: req.user._id });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    const editable = [
      'title',
      'description',
      'category',
      'subject',
      'startTime',
      'endTime',
      'priority',
      'recurrence',
      'daysOfWeek',
      'date',
      'startDate',
    ];
    for (const key of editable) {
      if (req.body[key] !== undefined) {
        activity[key] = req.body[key];
      }
    }

    activity.durationMinutes = calcDurationMinutes(activity.startTime, activity.endTime);
    if (activity.recurrence !== 'once') activity.date = '';

    await activity.save();
    const targetDate = isValidDateISO(req.query.date) ? req.query.date : formatDateISO();
    res.json({ activity: formatActivityForDate(activity, targetDate) });
  })
);

// Toggle completion ("flip") for a specific date
router.patch(
  '/:id/toggle',
  asyncHandler(async (req, res) => {
    const targetDate = isValidDateISO(req.body.date) ? req.body.date : formatDateISO();
    const activity = await Activity.findOne({ _id: req.params.id, user: req.user._id });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    const idx = activity.completedDates.indexOf(targetDate);
    let completed = false;
    if (idx === -1) {
      activity.completedDates.push(targetDate);
      completed = true;
    } else {
      activity.completedDates.splice(idx, 1);
      completed = false;
    }

    await activity.save();
    res.json({
      activity: { ...activity.toObject(), completed },
      date: targetDate,
    });
  })
);

// Delete an activity
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const activity = await Activity.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }
    res.json({ message: 'Activity deleted.' });
  })
);

export default router;
