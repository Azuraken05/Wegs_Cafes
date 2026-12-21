import { describe, expect, it } from 'vitest'
import { InsufficientStockError, LastOwnerError } from '@/lib/inventory'
import { createMockRepositories } from '../mockRepositories'

describe('mock repositories', () => {
  it('excludes hidden products by default and includes them when requested', async () => {
    const repos = createMockRepositories()
    const publicProducts = await repos.products.list()
    const allProducts = await repos.products.list({ includeHidden: true })

    expect(publicProducts.every((p) => p.status !== 'hidden')).toBe(true)
    expect(allProducts.some((p) => p.status === 'hidden')).toBe(true)
    expect(allProducts.length).toBeGreaterThan(publicProducts.length)
  })

  it('adjusts ingredient stock and records previous/resulting stock in movements', async () => {
    const repos = createMockRepositories()
    const before = await repos.ingredients.getById('ing_beans')
    expect(before).not.toBeNull()

    const { ingredient, movement } = await repos.ingredients.adjustStock({
      ingredient_id: 'ing_beans',
      type: 'in',
      quantity: 200,
      reason: 'Supplier delivery',
      user_id: 'usr_owner_1',
    })

    expect(ingredient.stock).toBe(before!.stock + 200)
    expect(movement.previous_stock).toBe(before!.stock)
    expect(movement.resulting_stock).toBe(before!.stock + 200)
    expect(movement.reason).toBe('Supplier delivery')

    const logs = await repos.stockMovements.list({ ingredientId: 'ing_beans' })
    expect(logs[0]?.id).toBe(movement.id)
  })

  it('deducts recipe ingredients on order create and computes total & change', async () => {
    const repos = createMockRepositories()
    const beansBefore = (await repos.ingredients.getById('ing_beans'))!.stock
    const milkBefore = (await repos.ingredients.getById('ing_milk'))!.stock

    const order = await repos.orders.create({
      user_id: 'usr_staff_1',
      payment_method: 'cash',
      reference: null,
      cash_received_centavos: 40000,
      items: [{ product_id: 'prd_latte', qty: 2 }],
    })

    expect(order.total_centavos).toBe(29000)
    expect(order.change_centavos).toBe(11000)

    const beansAfter = (await repos.ingredients.getById('ing_beans'))!.stock
    const milkAfter = (await repos.ingredients.getById('ing_milk'))!.stock
    expect(beansAfter).toBe(beansBefore - 36)
    expect(milkAfter).toBe(milkBefore - 360)
  })

  it('blocks order create atomically when stock is insufficient', async () => {
    const repos = createMockRepositories()
    const beansBefore = (await repos.ingredients.getById('ing_beans'))!.stock
    const caramelBefore = (await repos.ingredients.getById('ing_caramel'))!.stock

    // Caramel stock is 220ml; 10 Caramel Macchiatos need 300ml
    await expect(
      repos.orders.create({
        user_id: 'usr_staff_1',
        payment_method: 'online',
        reference: 'GCASH-TEST-1',
        cash_received_centavos: null,
        items: [{ product_id: 'prd_caramel_macchiato', qty: 10 }],
      }),
    ).rejects.toBeInstanceOf(InsufficientStockError)

    // Ensure neither caramel nor beans were modified
    expect((await repos.ingredients.getById('ing_beans'))!.stock).toBe(beansBefore)
    expect((await repos.ingredients.getById('ing_caramel'))!.stock).toBe(caramelBefore)
  })

  it('soft-deletes an order, keeps it viewable, and restores stock', async () => {
    const repos = createMockRepositories()
    const beansBefore = (await repos.ingredients.getById('ing_beans'))!.stock

    const order = await repos.orders.create({
      user_id: 'usr_staff_1',
      payment_method: 'cash',
      reference: null,
      cash_received_centavos: 15000,
      items: [{ product_id: 'prd_americano', qty: 1 }],
    })
    expect((await repos.ingredients.getById('ing_beans'))!.stock).toBe(beansBefore - 18)

    const deleted = await repos.orders.softDelete({
      order_id: order.id,
      deleted_by: 'usr_owner_1',
      deleted_by_name: 'Wegs Owner',
      reason: 'Customer cancelled',
    })

    expect(deleted.status).toBe('deleted')
    expect(deleted.delete_reason).toBe('Customer cancelled')
    expect(deleted.deleted_by_name).toBe('Wegs Owner')
    expect(deleted.deleted_at).not.toBeNull()
    expect((await repos.ingredients.getById('ing_beans'))!.stock).toBe(beansBefore)

    const stillViewable = await repos.orders.getById(order.id)
    expect(stillViewable?.status).toBe('deleted')
  })

  it('prevents removing the last Owner account', async () => {
    const repos = createMockRepositories()
    await expect(repos.users.remove('usr_owner_1')).rejects.toBeInstanceOf(LastOwnerError)
  })

  it('prevents demoting the last Owner account to Staff', async () => {
    const repos = createMockRepositories()
    await expect(repos.users.update('usr_owner_1', { role: 'staff' })).rejects.toBeInstanceOf(
      LastOwnerError,
    )
  })

  it('rejects manual stock deductions that would go negative', async () => {
    const repos = createMockRepositories()
    const eggBefore = (await repos.ingredients.getById('ing_egg'))!.stock

    await expect(
      repos.ingredients.adjustStock({
        ingredient_id: 'ing_egg',
        type: 'used',
        quantity: eggBefore + 1,
        reason: 'Over-deduction test',
        user_id: 'usr_staff_1',
      }),
    ).rejects.toBeInstanceOf(InsufficientStockError)

    expect((await repos.ingredients.getById('ing_egg'))!.stock).toBe(eggBefore)
  })

  it('restores and re-applies stock on order edit, rolling back if new items lack stock', async () => {
    const repos = createMockRepositories()
    const beansStart = (await repos.ingredients.getById('ing_beans'))!.stock
    const milkStart = (await repos.ingredients.getById('ing_milk'))!.stock

    const order = await repos.orders.create({
      user_id: 'usr_staff_1',
      payment_method: 'cash',
      reference: null,
      cash_received_centavos: 15000,
      items: [{ product_id: 'prd_americano', qty: 1 }],
    })
    expect((await repos.ingredients.getById('ing_beans'))!.stock).toBe(beansStart - 18)

    // Edit to Spanish Latte (18g beans, 180ml milk)
    const edited = await repos.orders.edit({
      order_id: order.id,
      items: [{ product_id: 'prd_latte', qty: 1 }],
      payment_method: 'cash',
      reference: null,
      cash_received_centavos: 20000,
      edited_by: 'usr_staff_1',
      edited_by_name: 'Sam Barista',
      reason: 'Upgraded to latte',
    })
    expect(edited.total_centavos).toBe(14500)
    expect(edited.edit_reason).toBe('Upgraded to latte')
    expect((await repos.ingredients.getById('ing_beans'))!.stock).toBe(beansStart - 18)
    expect((await repos.ingredients.getById('ing_milk'))!.stock).toBe(milkStart - 180)

    // Attempt impossible edit (10 Caramel Macchiatos need 300ml caramel; stock is 220ml)
    await expect(
      repos.orders.edit({
        order_id: order.id,
        items: [{ product_id: 'prd_caramel_macchiato', qty: 10 }],
        payment_method: 'online',
        reference: 'GCASH-FAIL',
        cash_received_centavos: null,
        edited_by: 'usr_staff_1',
        edited_by_name: 'Sam Barista',
        reason: 'Should roll back',
      }),
    ).rejects.toBeInstanceOf(InsufficientStockError)

    // Stock remains unchanged after rollback
    expect((await repos.ingredients.getById('ing_beans'))!.stock).toBe(beansStart - 18)
    expect((await repos.ingredients.getById('ing_milk'))!.stock).toBe(milkStart - 180)
  })
})
