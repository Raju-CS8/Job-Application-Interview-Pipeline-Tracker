const { z } = require('zod');
const {
  STAGES,
  PRIORITIES,
  WORK_MODES,
  SOURCES,
  INTERVIEW_OUTCOMES,
} = require('../models/application.model');

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Please provide a valid http(s) URL' }
  );

const optionalEmail = z
  .string()
  .trim()
  .refine(
    (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    { message: 'Please provide a valid contact email' }
  );

const optionalNullableDate = z
  .union([z.string().trim(), z.date(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    const date = new Date(val);
    return Number.isNaN(date.getTime()) ? 'INVALID_DATE' : date;
  })
  .refine((val) => val !== 'INVALID_DATE', { message: 'Invalid date format' });

const optionalNullableNumber = z
  .union([z.number(), z.string().trim(), z.null()])
  .optional()
  .transform((val) => {
    if (val === undefined) return undefined;
    if (val === null || val === '') return null;
    const num = Number(val);
    return Number.isNaN(num) ? 'INVALID_NUMBER' : num;
  })
  .refine((val) => val !== 'INVALID_NUMBER', { message: 'Must be a valid number' })
  .refine((val) => val === undefined || val === null || val >= 0, {
    message: 'Salary must be non-negative',
  });

const baseApplicationObject = z.object({
  company: z.string().trim().min(1, 'Company name is required').max(120),
  role: z.string().trim().min(1, 'Job role is required').max(120),
  location: z.string().trim().max(120).optional().default(''),
  workMode: z.enum(WORK_MODES).optional().default('hybrid'),
  status: z.enum(STAGES).optional().default('applied'),
  priority: z.enum(PRIORITIES).optional().default('medium'),
  source: z.enum(SOURCES).optional().default('LinkedIn'),
  resumeVersion: z.string().trim().max(60).optional().default('v1.0'),
  jobUrl: optionalUrl.optional().default(''),
  salaryMin: optionalNullableNumber,
  salaryMax: optionalNullableNumber,
  currency: z.string().trim().toUpperCase().max(10).optional().default('INR'),
  appliedDate: optionalNullableDate,
  followUpDate: optionalNullableDate,
  contactName: z.string().trim().max(100).optional().default(''),
  contactEmail: optionalEmail.optional().default(''),
  notes: z.string().trim().max(4000).optional().default(''),
  tags: z
    .array(z.string().trim().min(1).max(40))
    .max(15, 'Maximum 15 tags allowed')
    .optional()
    .default([]),
});

const createApplicationSchema = baseApplicationObject.refine(
  (data) => {
    if (data.salaryMin != null && data.salaryMax != null) {
      return data.salaryMax >= data.salaryMin;
    }
    return true;
  },
  {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['salaryMax'],
  }
);

const updateApplicationSchema = baseApplicationObject
  .partial()
  .extend({
    statusNote: z.string().trim().max(300).optional(),
  })
  .refine(
    (data) => {
      if (data.salaryMin != null && data.salaryMax != null) {
        return data.salaryMax >= data.salaryMin;
      }
      return true;
    },
    {
      message: 'Maximum salary must be greater than or equal to minimum salary',
      path: ['salaryMax'],
    }
  );

const updateStatusSchema = z.object({
  status: z.enum(STAGES),
  note: z.string().trim().max(300).optional().default(''),
});

const listApplicationsQuerySchema = z.object({
  status: z.enum(STAGES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  workMode: z.enum(WORK_MODES).optional(),
  source: z.enum(SOURCES).optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z
    .enum(['updatedAt', 'appliedDate', 'followUpDate', 'company', 'salaryMax', 'priority'])
    .optional()
    .default('updatedAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});

const createInterviewSchema = z.object({
  roundName: z.string().trim().min(1, 'Round name is required').max(100),
  scheduledAt: z
    .union([z.string().trim().min(1), z.date()])
    .transform((val) => new Date(val))
    .refine((d) => !Number.isNaN(d.getTime()), { message: 'Invalid interview date/time' }),
  durationMinutes: z.coerce.number().int().min(10).max(480).optional().default(45),
  interviewer: z.string().trim().max(100).optional().default(''),
  meetingLink: optionalUrl.optional().default(''),
  outcome: z.enum(INTERVIEW_OUTCOMES).optional().default('scheduled'),
  notes: z.string().trim().max(2000).optional().default(''),
});

const updateInterviewSchema = z.object({
  roundName: z.string().trim().min(1).max(100).optional(),
  scheduledAt: z
    .union([z.string().trim().min(1), z.date()])
    .transform((val) => new Date(val))
    .refine((d) => !Number.isNaN(d.getTime()), { message: 'Invalid interview date/time' })
    .optional(),
  durationMinutes: z.coerce.number().int().min(10).max(480).optional(),
  interviewer: z.string().trim().max(100).optional(),
  meetingLink: optionalUrl.optional(),
  outcome: z.enum(INTERVIEW_OUTCOMES).optional(),
  notes: z.string().trim().max(2000).optional(),
});

module.exports = {
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
  listApplicationsQuerySchema,
  createInterviewSchema,
  updateInterviewSchema,
};
