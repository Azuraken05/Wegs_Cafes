export type UserRole = 'owner' | 'staff'

export interface User {
  id: string
  firebase_uid: string
  name: string
  username: string
  role: UserRole
  created_at: string
}

export interface Ingredient {
  id: string
  name: string
  unit: string
  stock: number
  low_level: number
  created_at: string
  updated_at: string
}

export type ProductStatus = 'available' | 'out_of_stock' | 'hidden'

export interface Product {
  id: string
  name: string
  category: string
  price_centavos: number
  status: ProductStatus
  image_url: string | null
  image_public_id: string | null
  created_at: string
  updated_at: string
}

export interface ProductIngredient {
  id: string
  product_id: string
  ingredient_id: string
  quantity: number
}

export type PaymentMethod = 'cash' | 'online'

export type OrderStatus = 'completed' | 'deleted'

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  name: string
  price_centavos: number
  qty: number
}

export interface Order {
  id: string
  user_id: string
  total_centavos: number
  payment_method: PaymentMethod
  reference: string | null
  cash_received_centavos: number | null
  change_centavos: number | null
  status: OrderStatus
  created_at: string
  edited_at: string | null
  edited_by: string | null
  edited_by_name: string | null
  edit_reason: string | null
  deleted_at: string | null
  deleted_by: string | null
  deleted_by_name: string | null
  delete_reason: string | null
  items: OrderItem[]
}

export type StockMovementType = 'in' | 'out' | 'used' | 'order_deduct' | 'order_restore'

export interface StockMovement {
  id: string
  ingredient_id: string
  type: StockMovementType
  quantity: number
  previous_stock: number
  resulting_stock: number
  reason: string
  user_id: string
  created_at: string
}

export interface Feedback {
  id: string
  message: string
  created_at: string
}
