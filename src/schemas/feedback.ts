import { z } from 'zod'

export const createFeedbackSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Feedback message is required')
    .max(1000, 'Feedback message must be 1000 characters or less'),
})
