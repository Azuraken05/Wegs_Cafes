import type { Ingredient } from '@/types'

export interface StockShortage {
  ingredientId: string
  ingredientName: string
  required: number
  available: number
  unit: string
}

export class InsufficientStockError extends Error {
  constructor(public readonly shortages: StockShortage[]) {
    const details = shortages
      .map(
        (s) =>
          `${s.ingredientName}: need ${s.required}${s.unit}, available ${s.available}${s.unit}`,
      )
      .join('; ')
    super(`Insufficient stock (${details})`)
    this.name = 'InsufficientStockError'
  }
}

export class LastOwnerError extends Error {
  constructor() {
    super('Cannot remove the last Owner account')
    this.name = 'LastOwnerError'
  }
}

export function isLowStock(ingredient: Pick<Ingredient, 'stock' | 'low_level'>): boolean {
  return ingredient.stock <= ingredient.low_level
}
