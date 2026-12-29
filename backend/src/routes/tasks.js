import { Router } from 'express';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, type } = req.query;
    const filter = { user: req.user._id };
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.type = type;

    const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
    res.json({ tasks });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { title, subject, type, dueDate, estimatedMinutes, priority, status, notes } = req.body;
    if (!title || !dueDate) {
      return res.status(400).json({ message: 'Title and due date are required.' });
    }

    const task = await Task.create({
      user: req.user._id,
      title: String(title).trim(),
      subject: subject ? String(subject).trim() : 'General',
      type: type || 'assignment',
      dueDate,
      estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : 60,
      priority: priority || 'medium',
      status: ['todo', 'in_progress', 'done'].includes(status) ? status : 'todo',
      notes: notes ? String(notes).trim() : '',
    });

    res.status(201).json({ task });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const editable = ['title', 'subject', 'type', 'dueDate', 'estimatedMinutes', 'priority', 'status', 'notes'];
    for (const key of editable) {
      if (req.body[key] !== undefined) {
        task[key] = req.body[key];
      }
    }

    await task.save();
    res.json({ task });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    res.json({ message: 'Task deleted.' });
  })
);

export default router;
