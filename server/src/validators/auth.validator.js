const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
  targetRole: z.string().trim().max(100).optional(),
  weeklyGoal: z.coerce.number().int().min(1).max(100).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  targetRole: z.string().trim().max(100).optional(),
  weeklyGoal: z.coerce.number().int().min(1).max(100).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
};
