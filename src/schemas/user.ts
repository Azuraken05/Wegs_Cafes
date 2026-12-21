import { z } from 'zod'

export const userRoleSchema = z.enum(['owner', 'staff'])

export const createUserSchema = z.object({
  firebase_uid: z.string().trim().min(1, 'Firebase UID is required'),
  name: z.string().trim().min(1, 'Name is required'),
  username: z.string().trim().min(1, 'Username is required'),
  role: userRoleSchema,
})

export const updateUserSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty').optional(),
  username: z.string().trim().min(1, 'Username cannot be empty').optional(),
  role: userRoleSchema.optional(),
})
