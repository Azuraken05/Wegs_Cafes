import { z } from 'zod'

export const createIngredientSchema = z.object({
  name: z.string().trim().min(1, 'Ingredient name is required'),
  unit: z.string().trim().min(1, 'Unit is required'),
  stock: z.number().finite().min(0, 'Stock cannot be negative'),
  low_level: z.number().finite().min(0, 'Low-stock level cannot be negative'),
})

export const updateIngredientSchema = z.object({
  name: z.string().trim().min(1, 'Ingredient name cannot be empty').optional(),
  unit: z.string().trim().min(1, 'Unit cannot be empty').optional(),
  low_level: z.number().finite().min(0, 'Low-stock level cannot be negative').optional(),
})

export const adjustStockSchema = z.object({
  ingredient_id: z.string().trim().min(1, 'Ingredient ID is required'),
  type: z.enum(['in', 'out', 'used']),
  quantity: z.number().finite().positive('Quantity must be greater than 0'),
  reason: z.string().trim().min(1, 'Reason is required'),
  user_id: z.string().trim().min(1, 'User ID is required'),
})
