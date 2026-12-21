import { z } from 'zod'

export const paymentMethodSchema = z.enum(['cash', 'online'])

export const orderItemInputSchema = z.object({
  product_id: z.string().trim().min(1, 'Product ID is required'),
  qty: z.number().int('Quantity must be a whole number').min(1, 'Quantity must be at least 1'),
})

function validatePaymentFields(
  data: {
    payment_method: 'cash' | 'online'
    reference: string | null
    cash_received_centavos: number | null
  },
  ctx: z.RefinementCtx,
) {
  if (data.payment_method === 'cash' && data.cash_received_centavos === null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cash_received_centavos'],
      message: 'Cash received is required for cash payments',
    })
  }
  if (data.payment_method === 'online' && (!data.reference || data.reference.trim().length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['reference'],
      message: 'Reference number is required for online payments',
    })
  }
}

export const createOrderSchema = z
  .object({
    user_id: z.string().trim().min(1, 'User ID is required'),
    payment_method: paymentMethodSchema,
    reference: z.string().trim().nullable(),
    cash_received_centavos: z.number().int().min(0).nullable(),
    items: z.array(orderItemInputSchema).min(1, 'Order must contain at least one item'),
  })
  .superRefine(validatePaymentFields)

export const editOrderSchema = z
  .object({
    order_id: z.string().trim().min(1, 'Order ID is required'),
    items: z.array(orderItemInputSchema).min(1, 'Order must contain at least one item'),
    payment_method: paymentMethodSchema,
    reference: z.string().trim().nullable(),
    cash_received_centavos: z.number().int().min(0).nullable(),
    edited_by: z.string().trim().min(1, 'Editor ID is required'),
    edited_by_name: z.string().trim().min(1, 'Editor name is required'),
    reason: z.string().trim().min(1, 'Edit reason is required'),
  })
  .superRefine(validatePaymentFields)

export const deleteOrderSchema = z.object({
  order_id: z.string().trim().min(1, 'Order ID is required'),
  deleted_by: z.string().trim().min(1, 'Deleter ID is required'),
  deleted_by_name: z.string().trim().min(1, 'Deleter name is required'),
  reason: z.string().trim().min(1, 'Delete reason is required'),
})
