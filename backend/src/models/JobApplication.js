import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Temporary',
  'Other',
];

const jobApplicationSchema = new mongoose.Schema(
  {
        user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 160 },
    jobDescription: { type: String, trim: true, maxlength: 10000 },
    location: { type: String, trim: true, maxlength: 160 },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES },
    salaryMin: { type: Number, min: 0 },
    salaryMax: { type: Number, min: 0 },
    applicationDate: { type: Date, required: true },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      validate: {
        validator(value) {
          if (!value) return true;
          try {
            const url = new URL(value);
            return url.protocol === 'http:' || url.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Application URL must be a valid HTTP or HTTPS URL.',
      },
    },
    status: { type: String, required: true, enum: APPLICATION_STATUSES },
    notes: { type: String, trim: true, maxlength: 5000 },
  },
  { timestamps: true },
);

jobApplicationSchema.pre('validate', function validateSalaryRange() {
  if (
    this.salaryMin != null &&
    this.salaryMax != null &&
    this.salaryMax < this.salaryMin
  ) {
    this.invalidate('salaryMax', 'Maximum salary must be at least the minimum salary.');
  }
});

const JobApplication =
  mongoose.models.JobApplication ||
  mongoose.model('JobApplication', jobApplicationSchema);

export default JobApplication;
