import { describe, expect, it } from 'vitest'
import { isLowStock } from '@/lib/inventory'
import {
  calculateChangeCentavos,
  calculateOrderTotalCentavos,
  formatCentavos,
  pesosToCentavos,
} from '@/lib/money'

describe('money helpers', () => {
  it('formats integer centavos as PHP currency', () => {
    expect(formatCentavos(14500)).toContain('145.00')
    expect(formatCentavos(14500)).toContain('₱')
  })

  it('converts pesos to integer centavos safely', () => {
    expect(pesosToCentavos(19.99)).toBe(1999)
    expect(pesosToCentavos(145)).toBe(14500)
  })

  it('calculates order totals in centavos', () => {
    const total = calculateOrderTotalCentavos([
      { price_centavos: 11000, qty: 2 },
      { price_centavos: 14500, qty: 1 },
    ])
    expect(total).toBe(36500)
  })

  it('calculates cash change and throws on insufficient cash', () => {
    expect(calculateChangeCentavos(25500, 30000)).toBe(4500)
    expect(calculateChangeCentavos(25500, 25500)).toBe(0)
    expect(() => calculateChangeCentavos(25500, 20000)).toThrow(/Insufficient cash/)
  })
})

describe('inventory helpers', () => {
  it('detects low stock at or below low_level', () => {
    expect(isLowStock({ stock: 200, low_level: 300 })).toBe(true)
    expect(isLowStock({ stock: 300, low_level: 300 })).toBe(true)
    expect(isLowStock({ stock: 301, low_level: 300 })).toBe(false)
  })
})
