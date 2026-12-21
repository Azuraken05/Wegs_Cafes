import { z } from 'zod'

export const productStatusSchema = z.enum(['available', 'out_of_stock', 'hidden'])

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required'),
  category: z.string().trim().min(1, 'Category is required'),
  price_centavos: z.number().int('Price must be integer centavos').min(0, 'Price cannot be negative'),
  status: productStatusSchema,
  image_url: z.string().trim().url().nullable().optional(),
  image_public_id: z.string().trim().min(1).nullable().optional(),
})

export const updateProductSchema = z.object({
  name: z.string().trim().min(1, 'Product name cannot be empty').optional(),
  category: z.string().trim().min(1, 'Category cannot be empty').optional(),
  price_centavos: z
    .number()
    .int('Price must be integer centavos')
    .min(0, 'Price cannot be negative')
    .optional(),
  status: productStatusSchema.optional(),
  image_url: z.string().trim().url().nullable().optional(),
  image_public_id: z.string().trim().min(1).nullable().optional(),
})

export const recipeItemSchema = z.object({
  ingredient_id: z.string().trim().min(1, 'Ingredient ID is required'),
  quantity: z.number().finite().positive('Recipe quantity must be greater than 0'),
})

export const setRecipeSchema = z.array(recipeItemSchema)
