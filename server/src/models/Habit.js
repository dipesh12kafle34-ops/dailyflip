import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Habit name is required'],
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      enum: ['Study', 'Health', 'Mindset', 'Routine'],
      default: 'Study',
    },
    color: {
      type: String,
      default: '#4f46e5',
    },
    targetPerWeek: {
      type: Number,
      default: 7,
      min: 1,
      max: 7,
    },
    completedDates: {
      type: [String], // YYYY-MM-DD
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Habit', habitSchema);
