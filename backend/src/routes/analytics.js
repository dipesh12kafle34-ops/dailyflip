import { Router } from 'express';
import Activity from '../models/Activity.js';
import FocusSession from '../models/FocusSession.js';
import Habit from '../models/Habit.js';
import Task from '../models/Task.js';
import Journal from '../models/Journal.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import {
  activityAppliesOnDate,
  computeStreak,
  formatDateISO,
  getLastNDates,
  isValidDateISO,
  parseDateISO,
} from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const STUDY_CATEGORIES = new Set(['Study', 'Class', 'Assignment', 'Revision']);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const refDate = isValidDateISO(req.query.date) ? req.query.date : formatDateISO();
    const weekDates = getLastNDates(refDate, 7);
    const startWeek = weekDates[0];

    const [activities, sessions, habits, tasks, journals] = await Promise.all([
      Activity.find({ user: req.user._id, isArchived: false }),
      FocusSession.find({ user: req.user._id, date: { $gte: startWeek, $lte: refDate } }),
      Habit.find({ user: req.user._id }),
      Task.find({ user: req.user._id }),
      Journal.find({ user: req.user._id, date: { $gte: startWeek, $lte: refDate } }).sort({ date: 1 }),
    ]);

    const categoryMinutes = {};
    const subjectMinutes = {};
    const perfectOrActiveDays = new Set();

    const dailyStats = weekDates.map((d) => {
      const scheduled = activities.filter((a) => activityAppliesOnDate(a, d));
      const completed = scheduled.filter((a) => (a.completedDates || []).includes(d));
      const focusMins = sessions
        .filter((s) => s.date === d)
        .reduce((sum, s) => sum + s.durationMinutes, 0);

      let routineStudyMins = 0;
      for (const a of completed) {
        categoryMinutes[a.category] = (categoryMinutes[a.category] || 0) + a.durationMinutes;
        if (STUDY_CATEGORIES.has(a.category)) {
          routineStudyMins += a.durationMinutes;
          const subj = a.subject || a.category;
          subjectMinutes[subj] = (subjectMinutes[subj] || 0) + a.durationMinutes;
        }
      }

      if (completed.length > 0 || focusMins > 0) {
        perfectOrActiveDays.add(d);
      }

      const completionRate = scheduled.length > 0 ? Math.round((completed.length / scheduled.length) * 100) : 0;

      return {
        date: d,
        label: DAY_LABELS[parseDateISO(d).getDay()],
        scheduledCount: scheduled.length,
        completedCount: completed.length,
        completionRate,
        studyMinutes: routineStudyMins + focusMins,
        focusMinutes: focusMins,
      };
    });

    for (const s of sessions) {
      const subj = s.subject || 'General Study';
      subjectMinutes[subj] = (subjectMinutes[subj] || 0) + s.durationMinutes;
    }

    const totalScheduled = dailyStats.reduce((sum, d) => sum + d.scheduledCount, 0);
    const totalCompleted = dailyStats.reduce((sum, d) => sum + d.completedCount, 0);
    const totalStudyMinutes = dailyStats.reduce((sum, d) => sum + d.studyMinutes, 0);
    const totalFocusMinutes = dailyStats.reduce((sum, d) => sum + d.focusMinutes, 0);

    // Compute overall routine streak across past 60 days
    const last60 = getLastNDates(refDate, 60);
    const activeDates = last60.filter((d) =>
      activities.some((a) => activityAppliesOnDate(a, d) && (a.completedDates || []).includes(d))
    );
    const routineStreak = computeStreak(activeDates, refDate);

    const bestHabitStreak = habits.reduce((max, h) => {
      const s = computeStreak(h.completedDates, refDate);
      return Math.max(max, s.current);
    }, 0);

    const taskSummary = {
      total: tasks.length,
      done: tasks.filter((t) => t.status === 'done').length,
      pending: tasks.filter((t) => t.status !== 'done').length,
      overdue: tasks.filter((t) => t.status !== 'done' && t.dueDate < refDate).length,
      upcomingExams: tasks
        .filter((t) => t.status !== 'done' && t.type === 'exam' && t.dueDate >= refDate)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 3),
    };

    const categoryBreakdown = Object.entries(categoryMinutes)
      .map(([name, minutes]) => ({ name, minutes }))
      .sort((a, b) => b.minutes - a.minutes);

    const subjectBreakdown = Object.entries(subjectMinutes)
      .map(([name, minutes]) => ({ name, minutes }))
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 6);

    const todayStat = dailyStats[dailyStats.length - 1];

    res.json({
      referenceDate: refDate,
      today: todayStat,
      summary: {
        weeklyCompletionRate: totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0,
        totalCompleted,
        totalScheduled,
        totalStudyMinutes,
        totalFocusMinutes,
        routineStreak: routineStreak.current,
        bestRoutineStreak: routineStreak.best,
        bestHabitStreak,
        goalMinutesPerDay: req.user.dailyStudyGoalMinutes || 240,
      },
      dailyStats,
      categoryBreakdown,
      subjectBreakdown,
      taskSummary,
      moodTrend: journals.map((j) => ({ date: j.date, mood: j.mood, energy: j.energy })),
    });
  })
);

export default router;
