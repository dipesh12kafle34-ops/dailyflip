import mongoose from 'mongoose';

export const ACTIVITY_CATEGORIES = [
  'Study',
  'Class',
  'Assignment',
  'Revision',
  'Break',
  'Exercise',
  'Meal',
  'Personal',
  'Sleep',
];

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
    category: {
      type: String,
      enum: ACTIVITY_CATEGORIES,
      default: 'Study',
    },
    subject: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    startTime: {
      type: String, // HH:MM (24h)
      required: [true, 'Start time is required'],
      match: [/^\d{2}:\d{2}$/, 'Start time must use HH:MM format'],
    },
    endTime: {
      type: String, // HH:MM (24h)
      required: [true, 'End time is required'],
      match: [/^\d{2}:\d{2}$/, 'End time must use HH:MM format'],
    },
    durationMinutes: {
      type: Number,
      default: 60,
      min: 5,
      max: 1440,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    recurrence: {
      type: String,
      enum: ['daily', 'weekdays', 'weekends', 'custom', 'once'],
      default: 'daily',
    },
    daysOfWeek: {
      type: [Number], // 0 = Sun ... 6 = Sat
      default: [],
    },
    date: {
      type: String, // YYYY-MM-DD (used when recurrence === 'once')
      default: '',
    },
    startDate: {
      type: String, // YYYY-MM-DD (earliest date this recurring item shows up)
      default: '',
    },
    completedDates: {
      type: [String], // YYYY-MM-DD entries
      default: [],
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

activitySchema.index({ user: 1, startTime: 1 });

export default mongoose.model('Activity', activitySchema);
