const phpFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Format integer centavos as Philippine Peso (₱).
 * Example: 14500 -> "₱145.00"
 */
export function formatCentavos(centavos: number): string {
  return phpFormatter.format(centavos / 100)
}

/**
 * Convert a peso amount to integer centavos safely.
 */
export function pesosToCentavos(pesos: number): number {
  return Math.round(pesos * 100)
}

/**
 * Calculate order total in integer centavos from line items.
 */
export function calculateOrderTotalCentavos(
  items: Array<{ price_centavos: number; qty: number }>,
): number {
  return items.reduce((sum, item) => sum + item.price_centavos * item.qty, 0)
}

/**
 * Calculate cash change in integer centavos. Throws if cash received is less than total.
 */
export function calculateChangeCentavos(
  totalCentavos: number,
  cashReceivedCentavos: number,
): number {
  if (cashReceivedCentavos < totalCentavos) {
    throw new Error(
      `Insufficient cash received: need ${formatCentavos(totalCentavos)}, got ${formatCentavos(cashReceivedCentavos)}`,
    )
  }
  return cashReceivedCentavos - totalCentavos
}
