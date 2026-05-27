import { z } from 'zod';

// Username regex: only letters, numbers, and underscores
const usernameRegex = /^[a-zA-Z0-9_]+$/;

export const registerSchema = z.object({
  username: z.string()
    .min(3, { message: 'Username must be at least 3 characters long' })
    .max(15, { message: 'Username must be 15 characters or less' })
    .regex(usernameRegex, { message: 'Username can only contain letters, numbers, and underscores' })
    .transform(val => val.trim()),
  email: z.string()
    .email({ message: 'Invalid email address' })
    .transform(val => val.trim().toLowerCase()),
  password: z.string()
    .min(6, { message: 'Password must be at least 6 characters long' }),
  avatar: z.string().optional().default('indigo')
});

export const loginSchema = z.object({
  identifier: z.string()
    .min(1, { message: 'Username or Email is required' })
    .transform(val => val.trim()),
  password: z.string()
    .min(1, { message: 'Password is required' })
});
