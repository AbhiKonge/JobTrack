import mongoose from 'mongoose';

export const INTERVIEW_TYPES = ['Video Call', 'Phone Call', 'In-person', 'Other'];

const interviewSchema = new mongoose.Schema(
  {
    user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      required: true,
      index: true,
    },
    scheduledAt: { type: Date, required: true },
    type: { type: String, required: true, enum: INTERVIEW_TYPES },
    notes: { type: String, trim: true, maxlength: 5000 },
  },
  { timestamps: true },
);

interviewSchema.index({ scheduledAt: 1, _id: 1 });

const Interview =
  mongoose.models.Interview || mongoose.model('Interview', interviewSchema);

export default Interview;
