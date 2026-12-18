import mongoose from 'mongoose';

export const ACTIVITY_TYPES = ['created', 'updated', 'deleted'];

const applicationActivitySchema = new mongoose.Schema(
    {
      user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activityType: { type: String, required: true, enum: ACTIVITY_TYPES },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      required: true,
      immutable: true,
    },
    companyName: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    occurredAt: { type: Date, default: Date.now, immutable: true },
  },
  { versionKey: false },
);

applicationActivitySchema.index({ applicationId: 1, occurredAt: -1 });
applicationActivitySchema.index({ occurredAt: -1 });

const ApplicationActivity =
  mongoose.models.ApplicationActivity ||
  mongoose.model('ApplicationActivity', applicationActivitySchema);

export default ApplicationActivity;
