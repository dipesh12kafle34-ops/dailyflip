import mongoose from 'mongoose';

const focusSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Activity',
      default: null,
    },
    subject: {
      type: String,
      trim: true,
      default: 'General Study',
      maxlength: 80,
    },
    mode: {
      type: String,
      enum: ['pomodoro', 'deep', 'custom'],
      default: 'pomodoro',
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 360,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: 240,
    },
  },
  { timestamps: true }
);

export default mongoose.model('FocusSession', focusSessionSchema);
