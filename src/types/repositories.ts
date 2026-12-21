import type {
  Feedback,
  Ingredient,
  Order,
  OrderItem,
  PaymentMethod,
  Product,
  ProductIngredient,
  ProductStatus,
  StockMovement,
  StockMovementType,
  User,
  UserRole,
} from './domain'

export interface CreateUserInput {
  firebase_uid: string
  name: string
  username: string
  role: UserRole
}

export interface UpdateUserInput {
  name?: string
  username?: string
  role?: UserRole
}

export interface UserRepository {
  list(): Promise<User[]>
  getById(id: string): Promise<User | null>
  getByFirebaseUid(uid: string): Promise<User | null>
  create(input: CreateUserInput): Promise<User>
  update(id: string, input: UpdateUserInput): Promise<User>
  remove(id: string): Promise<void>
}

export interface CreateIngredientInput {
  name: string
  unit: string
  stock: number
  low_level: number
}

export interface UpdateIngredientInput {
  name?: string
  unit?: string
  low_level?: number
}

export interface AdjustStockInput {
  ingredient_id: string
  type: Extract<StockMovementType, 'in' | 'out' | 'used'>
  quantity: number
  reason: string
  user_id: string
}

export interface IngredientRepository {
  list(): Promise<Ingredient[]>
  getById(id: string): Promise<Ingredient | null>
  create(input: CreateIngredientInput): Promise<Ingredient>
  update(id: string, input: UpdateIngredientInput): Promise<Ingredient>
  adjustStock(input: AdjustStockInput): Promise<{ ingredient: Ingredient; movement: StockMovement }>
}

export interface CreateProductInput {
  name: string
  category: string
  price_centavos: number
  status: ProductStatus
  image_url?: string | null
  image_public_id?: string | null
}

export interface UpdateProductInput {
  name?: string
  category?: string
  price_centavos?: number
  status?: ProductStatus
  image_url?: string | null
  image_public_id?: string | null
}

export interface RecipeItemInput {
  ingredient_id: string
  quantity: number
}

export interface ProductRepository {
  list(options?: { includeHidden?: boolean }): Promise<Product[]>
  getById(id: string): Promise<Product | null>
  create(input: CreateProductInput): Promise<Product>
  update(id: string, input: UpdateProductInput): Promise<Product>
  remove(id: string): Promise<void>
  getRecipe(productId: string): Promise<ProductIngredient[]>
  setRecipe(productId: string, items: RecipeItemInput[]): Promise<ProductIngredient[]>
}

export interface CreateOrderInput {
  user_id: string
  payment_method: PaymentMethod
  reference: string | null
  cash_received_centavos: number | null
  items: Array<Pick<OrderItem, 'product_id' | 'qty'>>
}

export interface EditOrderInput {
  order_id: string
  items: Array<Pick<OrderItem, 'product_id' | 'qty'>>
  payment_method: PaymentMethod
  reference: string | null
  cash_received_centavos: number | null
  edited_by: string
  edited_by_name: string
  reason: string
}

export interface DeleteOrderInput {
  order_id: string
  deleted_by: string
  deleted_by_name: string
  reason: string
}

export interface OrderRepository {
  list(options?: { includeDeleted?: boolean; from?: string; to?: string }): Promise<Order[]>
  getById(id: string): Promise<Order | null>
  create(input: CreateOrderInput): Promise<Order>
  edit(input: EditOrderInput): Promise<Order>
  softDelete(input: DeleteOrderInput): Promise<Order>
}

export interface StockMovementRepository {
  list(options?: { ingredientId?: string }): Promise<StockMovement[]>
}

export interface FeedbackRepository {
  list(): Promise<Feedback[]>
  create(message: string): Promise<Feedback>
}

export interface Repositories {
  users: UserRepository
  ingredients: IngredientRepository
  products: ProductRepository
  orders: OrderRepository
  stockMovements: StockMovementRepository
  feedback: FeedbackRepository
}
