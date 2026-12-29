import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 140,
    },
    subject: {
      type: String,
      trim: true,
      default: 'General',
      maxlength: 80,
    },
    type: {
      type: String,
      enum: ['assignment', 'exam', 'project', 'quiz', 'reading'],
      default: 'assignment',
    },
    dueDate: {
      type: String, // YYYY-MM-DD
      required: [true, 'Due date is required'],
    },
    estimatedMinutes: {
      type: Number,
      default: 60,
      min: 5,
      max: 3000,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done'],
      default: 'todo',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 600,
    },
  },
  { timestamps: true }
);

taskSchema.index({ user: 1, dueDate: 1 });

export default mongoose.model('Task', taskSchema);
