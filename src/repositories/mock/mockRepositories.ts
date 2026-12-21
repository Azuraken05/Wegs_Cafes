import { InsufficientStockError, LastOwnerError, type StockShortage } from '@/lib/inventory'
import { calculateChangeCentavos, calculateOrderTotalCentavos } from '@/lib/money'
import {
  adjustStockSchema,
  createFeedbackSchema,
  createIngredientSchema,
  createOrderSchema,
  createProductSchema,
  createUserSchema,
  deleteOrderSchema,
  editOrderSchema,
  setRecipeSchema,
  updateIngredientSchema,
  updateProductSchema,
  updateUserSchema,
} from '@/schemas'
import type {
  AdjustStockInput,
  CreateIngredientInput,
  CreateOrderInput,
  CreateProductInput,
  CreateUserInput,
  DeleteOrderInput,
  EditOrderInput,
  Feedback,
  Ingredient,
  Order,
  OrderItem,
  Product,
  ProductIngredient,
  RecipeItemInput,
  Repositories,
  StockMovement,
  UpdateIngredientInput,
  UpdateProductInput,
  UpdateUserInput,
  User,
} from '@/types'
import { createSeedData } from './seed'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function nowIso(): string {
  return new Date().toISOString()
}

export function createMockRepositories(): Repositories {
  const store = createSeedData()

  function aggregateIngredientNeeds(items: Array<Pick<OrderItem, 'product_id' | 'qty'>>): Map<string, number> {
    const needs = new Map<string, number>()
    for (const item of items) {
      const recipe = store.productIngredients.filter((pi) => pi.product_id === item.product_id)
      for (const entry of recipe) {
        const required = entry.quantity * item.qty
        needs.set(entry.ingredient_id, (needs.get(entry.ingredient_id) ?? 0) + required)
      }
    }
    return needs
  }

  function assertSufficientStock(needs: Map<string, number>): void {
    const shortages: StockShortage[] = []
    for (const [ingredientId, required] of needs.entries()) {
      const ingredient = store.ingredients.find((i) => i.id === ingredientId)
      if (!ingredient) {
        throw new Error(`Ingredient not found: ${ingredientId}`)
      }
      if (ingredient.stock < required) {
        shortages.push({
          ingredientId: ingredient.id,
          ingredientName: ingredient.name,
          required,
          available: ingredient.stock,
          unit: ingredient.unit,
        })
      }
    }
    if (shortages.length > 0) {
      throw new InsufficientStockError(shortages)
    }
  }

  function applyOrderStockDelta(
    needs: Map<string, number>,
    mode: 'deduct' | 'restore',
    reason: string,
    userId: string,
    timestamp: string,
  ): void {
    for (const [ingredientId, quantity] of needs.entries()) {
      const ingredient = store.ingredients.find((i) => i.id === ingredientId)
      if (!ingredient) continue

      const previous_stock = ingredient.stock
      const resulting_stock = mode === 'deduct' ? previous_stock - quantity : previous_stock + quantity
      ingredient.stock = resulting_stock
      ingredient.updated_at = timestamp

      store.stockMovements.unshift({
        id: makeId('mv'),
        ingredient_id: ingredient.id,
        type: mode === 'deduct' ? 'order_deduct' : 'order_restore',
        quantity,
        previous_stock,
        resulting_stock,
        reason,
        user_id: userId,
        created_at: timestamp,
      })
    }
  }

  function buildOrderItems(
    orderId: string,
    items: Array<Pick<OrderItem, 'product_id' | 'qty'>>,
  ): OrderItem[] {
    return items.map((item) => {
      const product = store.products.find((p) => p.id === item.product_id)
      if (!product) throw new Error(`Product not found: ${item.product_id}`)
      return {
        id: makeId('oi'),
        order_id: orderId,
        product_id: product.id,
        name: product.name,
        price_centavos: product.price_centavos,
        qty: item.qty,
      }
    })
  }

  const users: Repositories['users'] = {
    async list() {
      return clone(store.users)
    },
    async getById(id) {
      const user = store.users.find((u) => u.id === id)
      return user ? clone(user) : null
    },
    async getByFirebaseUid(uid) {
      const user = store.users.find((u) => u.firebase_uid === uid)
      return user ? clone(user) : null
    },
    async create(rawInput: CreateUserInput) {
      const input = createUserSchema.parse(rawInput)
      const user: User = {
        id: makeId('usr'),
        firebase_uid: input.firebase_uid,
        name: input.name,
        username: input.username,
        role: input.role,
        created_at: nowIso(),
      }
      store.users.push(user)
      return clone(user)
    },
    async update(id: string, rawInput: UpdateUserInput) {
      const input = updateUserSchema.parse(rawInput)
      const user = store.users.find((u) => u.id === id)
      if (!user) throw new Error(`User not found: ${id}`)
      if (user.role === 'owner' && input.role === 'staff') {
        const ownerCount = store.users.filter((u) => u.role === 'owner').length
        if (ownerCount <= 1) {
          throw new LastOwnerError()
        }
      }
      if (input.name !== undefined) user.name = input.name
      if (input.username !== undefined) user.username = input.username
      if (input.role !== undefined) user.role = input.role
      return clone(user)
    },
    async remove(id: string) {
      const index = store.users.findIndex((u) => u.id === id)
      if (index === -1) throw new Error(`User not found: ${id}`)
      const target = store.users[index]!
      if (target.role === 'owner') {
        const ownerCount = store.users.filter((u) => u.role === 'owner').length
        if (ownerCount <= 1) {
          throw new LastOwnerError()
        }
      }
      store.users.splice(index, 1)
    },
  }

  const ingredients: Repositories['ingredients'] = {
    async list() {
      return clone(store.ingredients)
    },
    async getById(id) {
      const item = store.ingredients.find((i) => i.id === id)
      return item ? clone(item) : null
    },
    async create(rawInput: CreateIngredientInput) {
      const input = createIngredientSchema.parse(rawInput)
      const timestamp = nowIso()
      const ingredient: Ingredient = {
        id: makeId('ing'),
        name: input.name,
        unit: input.unit,
        stock: input.stock,
        low_level: input.low_level,
        created_at: timestamp,
        updated_at: timestamp,
      }
      store.ingredients.push(ingredient)
      return clone(ingredient)
    },
    async update(id: string, rawInput: UpdateIngredientInput) {
      const input = updateIngredientSchema.parse(rawInput)
      const ingredient = store.ingredients.find((i) => i.id === id)
      if (!ingredient) throw new Error(`Ingredient not found: ${id}`)
      if (input.name !== undefined) ingredient.name = input.name
      if (input.unit !== undefined) ingredient.unit = input.unit
      if (input.low_level !== undefined) ingredient.low_level = input.low_level
      ingredient.updated_at = nowIso()
      return clone(ingredient)
    },
    async adjustStock(rawInput: AdjustStockInput) {
      const input = adjustStockSchema.parse(rawInput)
      const ingredient = store.ingredients.find((i) => i.id === input.ingredient_id)
      if (!ingredient) throw new Error(`Ingredient not found: ${input.ingredient_id}`)

      const previous_stock = ingredient.stock
      const delta = input.type === 'in' ? input.quantity : -input.quantity
      const resulting_stock = previous_stock + delta

      if (resulting_stock < 0) {
        throw new InsufficientStockError([
          {
            ingredientId: ingredient.id,
            ingredientName: ingredient.name,
            required: input.quantity,
            available: previous_stock,
            unit: ingredient.unit,
          },
        ])
      }

      ingredient.stock = resulting_stock
      ingredient.updated_at = nowIso()

      const movement: StockMovement = {
        id: makeId('mv'),
        ingredient_id: ingredient.id,
        type: input.type,
        quantity: input.quantity,
        previous_stock,
        resulting_stock,
        reason: input.reason,
        user_id: input.user_id,
        created_at: ingredient.updated_at,
      }
      store.stockMovements.unshift(movement)

      return { ingredient: clone(ingredient), movement: clone(movement) }
    },
  }

  const products: Repositories['products'] = {
    async list(options) {
      const includeHidden = options?.includeHidden ?? false
      const result = includeHidden
        ? store.products
        : store.products.filter((p) => p.status !== 'hidden')
      return clone(result)
    },
    async getById(id) {
      const product = store.products.find((p) => p.id === id)
      return product ? clone(product) : null
    },
    async create(rawInput: CreateProductInput) {
      const input = createProductSchema.parse(rawInput)
      const timestamp = nowIso()
      const product: Product = {
        id: makeId('prd'),
        name: input.name,
        category: input.category,
        price_centavos: input.price_centavos,
        status: input.status,
        image_url: input.image_url ?? null,
        image_public_id: input.image_public_id ?? null,
        created_at: timestamp,
        updated_at: timestamp,
      }
      store.products.push(product)
      return clone(product)
    },
    async update(id: string, rawInput: UpdateProductInput) {
      const input = updateProductSchema.parse(rawInput)
      const product = store.products.find((p) => p.id === id)
      if (!product) throw new Error(`Product not found: ${id}`)
      if (input.name !== undefined) product.name = input.name
      if (input.category !== undefined) product.category = input.category
      if (input.price_centavos !== undefined) product.price_centavos = input.price_centavos
      if (input.status !== undefined) product.status = input.status
      if (input.image_url !== undefined) product.image_url = input.image_url
      if (input.image_public_id !== undefined) product.image_public_id = input.image_public_id
      product.updated_at = nowIso()
      return clone(product)
    },
    async remove(id: string) {
      const index = store.products.findIndex((p) => p.id === id)
      if (index === -1) throw new Error(`Product not found: ${id}`)
      store.products.splice(index, 1)
      store.productIngredients = store.productIngredients.filter((pi) => pi.product_id !== id)
    },
    async getRecipe(productId: string) {
      return clone(store.productIngredients.filter((pi) => pi.product_id === productId))
    },
    async setRecipe(productId: string, rawItems: RecipeItemInput[]) {
      const items = setRecipeSchema.parse(rawItems)
      store.productIngredients = store.productIngredients.filter((pi) => pi.product_id !== productId)
      const created: ProductIngredient[] = items.map((item) => ({
        id: makeId('pi'),
        product_id: productId,
        ingredient_id: item.ingredient_id,
        quantity: item.quantity,
      }))
      store.productIngredients.push(...created)
      return clone(created)
    },
  }

  const orders: Repositories['orders'] = {
    async list(options) {
      const includeDeleted = options?.includeDeleted ?? true
      const filtered = store.orders.filter((order) => {
        if (!includeDeleted && order.status === 'deleted') return false
        if (options?.from && order.created_at < options.from) return false
        if (options?.to && order.created_at > options.to) return false
        return true
      })
      return clone(filtered)
    },
    async getById(id) {
      const order = store.orders.find((o) => o.id === id)
      return order ? clone(order) : null
    },
    async create(rawInput: CreateOrderInput) {
      const input = createOrderSchema.parse(rawInput)
      const orderId = makeId('ord')
      const items = buildOrderItems(orderId, input.items)
      const total_centavos = calculateOrderTotalCentavos(items)
      const change_centavos =
        input.payment_method === 'cash' && input.cash_received_centavos !== null
          ? calculateChangeCentavos(total_centavos, input.cash_received_centavos)
          : null

      const needs = aggregateIngredientNeeds(input.items)
      assertSufficientStock(needs)

      const timestamp = nowIso()
      applyOrderStockDelta(needs, 'deduct', `Order ${orderId}`, input.user_id, timestamp)

      const order: Order = {
        id: orderId,
        user_id: input.user_id,
        total_centavos,
        payment_method: input.payment_method,
        reference: input.payment_method === 'online' ? input.reference : null,
        cash_received_centavos: input.payment_method === 'cash' ? input.cash_received_centavos : null,
        change_centavos,
        status: 'completed',
        created_at: timestamp,
        edited_at: null,
        edited_by: null,
        edited_by_name: null,
        edit_reason: null,
        deleted_at: null,
        deleted_by: null,
        deleted_by_name: null,
        delete_reason: null,
        items,
      }
      store.orders.unshift(order)
      return clone(order)
    },
    async edit(rawInput: EditOrderInput) {
      const input = editOrderSchema.parse(rawInput)
      const order = store.orders.find((o) => o.id === input.order_id)
      if (!order) throw new Error(`Order not found: ${input.order_id}`)

      const newItems = buildOrderItems(order.id, input.items)
      const total_centavos = calculateOrderTotalCentavos(newItems)
      const change_centavos =
        input.payment_method === 'cash' && input.cash_received_centavos !== null
          ? calculateChangeCentavos(total_centavos, input.cash_received_centavos)
          : null

      // Snapshot ingredients & movements so we can roll back if new items fail stock check
      const prevIngredients = clone(store.ingredients)
      const prevMovements = clone(store.stockMovements)
      const timestamp = nowIso()

      try {
        if (order.status === 'completed') {
          const oldNeeds = aggregateIngredientNeeds(order.items)
          applyOrderStockDelta(
            oldNeeds,
            'restore',
            `Order ${order.id} edited (restore): ${input.reason}`,
            input.edited_by,
            timestamp,
          )
        }

        const newNeeds = aggregateIngredientNeeds(input.items)
        assertSufficientStock(newNeeds)
        applyOrderStockDelta(
          newNeeds,
          'deduct',
          `Order ${order.id} edited (apply): ${input.reason}`,
          input.edited_by,
          timestamp,
        )
      } catch (err) {
        store.ingredients = prevIngredients
        store.stockMovements = prevMovements
        throw err
      }

      order.items = newItems
      order.total_centavos = total_centavos
      order.payment_method = input.payment_method
      order.reference = input.payment_method === 'online' ? input.reference : null
      order.cash_received_centavos =
        input.payment_method === 'cash' ? input.cash_received_centavos : null
      order.change_centavos = change_centavos
      order.edited_at = timestamp
      order.edited_by = input.edited_by
      order.edited_by_name = input.edited_by_name
      order.edit_reason = input.reason
      return clone(order)
    },
    async softDelete(rawInput: DeleteOrderInput) {
      const input = deleteOrderSchema.parse(rawInput)
      const order = store.orders.find((o) => o.id === input.order_id)
      if (!order) throw new Error(`Order not found: ${input.order_id}`)

      if (order.status !== 'deleted') {
        const timestamp = nowIso()
        const needs = aggregateIngredientNeeds(order.items)
        applyOrderStockDelta(
          needs,
          'restore',
          `Order ${order.id} deleted: ${input.reason}`,
          input.deleted_by,
          timestamp,
        )

        order.status = 'deleted'
        order.deleted_at = timestamp
        order.deleted_by = input.deleted_by
        order.deleted_by_name = input.deleted_by_name
        order.delete_reason = input.reason
      }

      return clone(order)
    },
  }

  const stockMovements: Repositories['stockMovements'] = {
    async list(options) {
      const result = options?.ingredientId
        ? store.stockMovements.filter((m) => m.ingredient_id === options.ingredientId)
        : store.stockMovements
      return clone(result)
    },
  }

  const feedback: Repositories['feedback'] = {
    async list() {
      return clone(store.feedback)
    },
    async create(message: string) {
      const parsed = createFeedbackSchema.parse({ message })
      const item: Feedback = {
        id: makeId('fb'),
        message: parsed.message,
        created_at: nowIso(),
      }
      store.feedback.unshift(item)
      return clone(item)
    },
  }

  return {
    users,
    ingredients,
    products,
    orders,
    stockMovements,
    feedback,
  }
}
