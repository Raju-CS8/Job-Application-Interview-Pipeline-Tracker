const mongoose = require('mongoose');

const STAGES = [
  'wishlist',
  'applied',
  'screening',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
];

const PRIORITIES = ['low', 'medium', 'high'];
const WORK_MODES = ['remote', 'hybrid', 'onsite'];
const SOURCES = [
  'LinkedIn',
  'Company Site',
  'Referral',
  'Indeed',
  'Wellfound',
  'Naukri',
  'Other',
];
const INTERVIEW_OUTCOMES = ['scheduled', 'passed', 'failed', 'pending', 'cancelled'];

const interviewRoundSchema = new mongoose.Schema(
  {
    roundName: {
      type: String,
      required: [true, 'Interview round name is required'],
      trim: true,
      maxlength: 100,
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Interview scheduled date/time is required'],
    },
    durationMinutes: {
      type: Number,
      min: 10,
      max: 480,
      default: 45,
    },
    interviewer: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    meetingLink: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    outcome: {
      type: String,
      enum: INTERVIEW_OUTCOMES,
      default: 'scheduled',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  { timestamps: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    fromStatus: {
      type: String,
      enum: [...STAGES, null],
      default: null,
    },
    toStatus: {
      type: String,
      enum: STAGES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'hybrid',
    },
    status: {
      type: String,
      enum: STAGES,
      default: 'applied',
      index: true,
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'medium',
    },
    source: {
      type: String,
      enum: SOURCES,
      default: 'LinkedIn',
    },
    resumeVersion: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'v1.0',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    salaryMin: {
      type: Number,
      min: 0,
      default: null,
    },
    salaryMax: {
      type: Number,
      min: 0,
      default: null,
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 10,
      default: 'INR',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    contactName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    interviews: {
      type: [interviewRoundSchema],
      default: [],
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, updatedAt: -1 });
applicationSchema.index({ user: 1, followUpDate: 1 });
applicationSchema.index({ user: 1, company: 'text', role: 'text', notes: 'text' });

applicationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Application = mongoose.model('Application', applicationSchema);

module.exports = {
  Application,
  STAGES,
  PRIORITIES,
  WORK_MODES,
  SOURCES,
  INTERVIEW_OUTCOMES,
};
