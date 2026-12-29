import mongoose from 'mongoose';

const journalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    mood: {
      type: Number, // 1 = Drained ... 5 = Energized
      min: 1,
      max: 5,
      default: 3,
    },
    energy: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    wins: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    challenges: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    tomorrowFocus: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
  },
  { timestamps: true }
);

journalSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('Journal', journalSchema);
