import type {
  Feedback,
  Ingredient,
  Order,
  Product,
  ProductIngredient,
  StockMovement,
  User,
} from '@/types'

const now = '2026-12-22T08:00:00.000Z'

export interface SeedData {
  users: User[]
  ingredients: Ingredient[]
  products: Product[]
  productIngredients: ProductIngredient[]
  orders: Order[]
  stockMovements: StockMovement[]
  feedback: Feedback[]
}

export function createSeedData(): SeedData {
  const users: User[] = [
    {
      id: 'usr_owner_1',
      firebase_uid: 'mock_uid_owner_1',
      name: 'Wegs Owner',
      username: 'owner',
      role: 'owner',
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'usr_staff_1',
      firebase_uid: 'mock_uid_staff_1',
      name: 'Sam Barista',
      username: 'sam',
      role: 'staff',
      created_at: '2026-12-05T09:00:00.000Z',
    },
  ]

  const ingredients: Ingredient[] = [
    {
      id: 'ing_beans',
      name: 'Espresso Beans',
      unit: 'g',
      stock: 1800,
      low_level: 500,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'ing_milk',
      name: 'Fresh Milk',
      unit: 'ml',
      stock: 3200,
      low_level: 1000,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'ing_caramel',
      name: 'Caramel Syrup',
      unit: 'ml',
      stock: 220,
      low_level: 300,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'ing_matcha',
      name: 'Matcha Powder',
      unit: 'g',
      stock: 240,
      low_level: 100,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'ing_bread',
      name: 'Sourdough Loaf',
      unit: 'slice',
      stock: 18,
      low_level: 10,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'ing_egg',
      name: 'Egg',
      unit: 'pc',
      stock: 8,
      low_level: 12,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
  ]

  const products: Product[] = [
    {
      id: 'prd_americano',
      name: 'Iced Americano',
      category: 'Coffee',
      price_centavos: 11000,
      status: 'available',
      image_url: null,
      image_public_id: null,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prd_latte',
      name: 'Spanish Latte',
      category: 'Coffee',
      price_centavos: 14500,
      status: 'available',
      image_url: null,
      image_public_id: null,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prd_caramel_macchiato',
      name: 'Caramel Macchiato',
      category: 'Coffee',
      price_centavos: 15500,
      status: 'available',
      image_url: null,
      image_public_id: null,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prd_matcha',
      name: 'Iced Matcha Latte',
      category: 'Non-Coffee',
      price_centavos: 16000,
      status: 'out_of_stock',
      image_url: null,
      image_public_id: null,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prd_breakfast_toast',
      name: 'Wegs Egg Toast',
      category: 'Food',
      price_centavos: 18500,
      status: 'available',
      image_url: null,
      image_public_id: null,
      created_at: '2026-12-01T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'prd_secret_menu',
      name: 'Seasonal Cold Brew (Draft)',
      category: 'Coffee',
      price_centavos: 17000,
      status: 'hidden',
      image_url: null,
      image_public_id: null,
      created_at: '2026-12-10T08:00:00.000Z',
      updated_at: now,
    },
  ]

  const productIngredients: ProductIngredient[] = [
    { id: 'pi_1', product_id: 'prd_americano', ingredient_id: 'ing_beans', quantity: 18 },
    { id: 'pi_2', product_id: 'prd_latte', ingredient_id: 'ing_beans', quantity: 18 },
    { id: 'pi_3', product_id: 'prd_latte', ingredient_id: 'ing_milk', quantity: 180 },
    { id: 'pi_4', product_id: 'prd_caramel_macchiato', ingredient_id: 'ing_beans', quantity: 18 },
    { id: 'pi_5', product_id: 'prd_caramel_macchiato', ingredient_id: 'ing_milk', quantity: 180 },
    { id: 'pi_6', product_id: 'prd_caramel_macchiato', ingredient_id: 'ing_caramel', quantity: 30 },
    { id: 'pi_7', product_id: 'prd_matcha', ingredient_id: 'ing_matcha', quantity: 6 },
    { id: 'pi_8', product_id: 'prd_matcha', ingredient_id: 'ing_milk', quantity: 200 },
    { id: 'pi_9', product_id: 'prd_breakfast_toast', ingredient_id: 'ing_bread', quantity: 2 },
    { id: 'pi_10', product_id: 'prd_breakfast_toast', ingredient_id: 'ing_egg', quantity: 2 },
  ]

  const orders: Order[] = [
    {
      id: 'ord_1001',
      user_id: 'usr_staff_1',
      total_centavos: 25500,
      payment_method: 'cash',
      reference: null,
      cash_received_centavos: 30000,
      change_centavos: 4500,
      status: 'completed',
      created_at: '2026-12-22T01:30:00.000Z',
      edited_at: null,
      edited_by: null,
      edited_by_name: null,
      edit_reason: null,
      deleted_at: null,
      deleted_by: null,
      deleted_by_name: null,
      delete_reason: null,
      items: [
        {
          id: 'oi_1',
          order_id: 'ord_1001',
          product_id: 'prd_americano',
          name: 'Iced Americano',
          price_centavos: 11000,
          qty: 1,
        },
        {
          id: 'oi_2',
          order_id: 'ord_1001',
          product_id: 'prd_latte',
          name: 'Spanish Latte',
          price_centavos: 14500,
          qty: 1,
        },
      ],
    },
    {
      id: 'ord_1002',
      user_id: 'usr_staff_1',
      total_centavos: 34000,
      payment_method: 'online',
      reference: 'GCASH-20261222-8841',
      cash_received_centavos: null,
      change_centavos: null,
      status: 'completed',
      created_at: '2026-12-22T02:15:00.000Z',
      edited_at: null,
      edited_by: null,
      edited_by_name: null,
      edit_reason: null,
      deleted_at: null,
      deleted_by: null,
      deleted_by_name: null,
      delete_reason: null,
      items: [
        {
          id: 'oi_3',
          order_id: 'ord_1002',
          product_id: 'prd_caramel_macchiato',
          name: 'Caramel Macchiato',
          price_centavos: 15500,
          qty: 1,
        },
        {
          id: 'oi_4',
          order_id: 'ord_1002',
          product_id: 'prd_breakfast_toast',
          name: 'Wegs Egg Toast',
          price_centavos: 18500,
          qty: 1,
        },
      ],
    },
  ]

  const stockMovements: StockMovement[] = [
    {
      id: 'mv_1',
      ingredient_id: 'ing_beans',
      type: 'in',
      quantity: 2000,
      previous_stock: 0,
      resulting_stock: 2000,
      reason: 'Initial opening stock',
      user_id: 'usr_owner_1',
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'mv_2',
      ingredient_id: 'ing_milk',
      type: 'in',
      quantity: 4000,
      previous_stock: 0,
      resulting_stock: 4000,
      reason: 'Initial opening stock',
      user_id: 'usr_owner_1',
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 'mv_3',
      ingredient_id: 'ing_caramel',
      type: 'used',
      quantity: 80,
      previous_stock: 300,
      resulting_stock: 220,
      reason: 'Morning prep & sample drinks',
      user_id: 'usr_staff_1',
      created_at: '2026-12-22T01:00:00.000Z',
    },
  ]

  const feedback: Feedback[] = [
    {
      id: 'fb_1',
      message: 'Cozy spot and great Spanish Latte! Will definitely come back with friends.',
      created_at: '2026-12-21T10:30:00.000Z',
    },
  ]

  return {
    users,
    ingredients,
    products,
    productIngredients,
    orders,
    stockMovements,
    feedback,
  }
}
