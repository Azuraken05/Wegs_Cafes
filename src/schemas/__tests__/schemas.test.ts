import { describe, expect, it } from 'vitest'
import {
  adjustStockSchema,
  createOrderSchema,
  deleteOrderSchema,
  editOrderSchema,
} from '@/schemas'

describe('Zod validation schemas', () => {
  it('requires cash_received_centavos for cash orders', () => {
    const result = createOrderSchema.safeParse({
      user_id: 'usr_1',
      payment_method: 'cash',
      reference: null,
      cash_received_centavos: null,
      items: [{ product_id: 'prd_americano', qty: 1 }],
    })
    expect(result.success).toBe(false)
  })

  it('requires non-empty reference for online orders', () => {
    const result = createOrderSchema.safeParse({
      user_id: 'usr_1',
      payment_method: 'online',
      reference: '   ',
      cash_received_centavos: null,
      items: [{ product_id: 'prd_americano', qty: 1 }],
    })
    expect(result.success).toBe(false)
  })

  it('requires a reason for edit and delete order operations', () => {
    expect(
      editOrderSchema.safeParse({
        order_id: 'ord_1',
        items: [{ product_id: 'prd_americano', qty: 1 }],
        payment_method: 'cash',
        reference: null,
        cash_received_centavos: 15000,
        edited_by: 'usr_1',
        edited_by_name: 'Sam',
        reason: '   ',
      }).success,
    ).toBe(false)

    expect(
      deleteOrderSchema.safeParse({
        order_id: 'ord_1',
        deleted_by: 'usr_1',
        deleted_by_name: 'Sam',
        reason: '',
      }).success,
    ).toBe(false)
  })

  it('requires positive quantity and reason for stock adjustments', () => {
    expect(
      adjustStockSchema.safeParse({
        ingredient_id: 'ing_beans',
        type: 'in',
        quantity: 0,
        reason: 'Restock',
        user_id: 'usr_1',
      }).success,
    ).toBe(false)

    expect(
      adjustStockSchema.safeParse({
        ingredient_id: 'ing_beans',
        type: 'used',
        quantity: 50,
        reason: '  ',
        user_id: 'usr_1',
      }).success,
    ).toBe(false)
  })
})
