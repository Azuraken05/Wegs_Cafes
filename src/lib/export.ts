import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { isLowStock } from '@/lib/inventory'
import type { Ingredient, Order } from '@/types'

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportSalesCsv(orders: Order[], filename = 'wegs-sales-report.csv'): void {
  const headers = ['Order ID', 'Date', 'Status', 'Payment Method', 'Reference', 'Total (PHP)', 'Items']
  const rows = orders.map((order) => [
    order.id,
    new Date(order.created_at).toISOString(),
    order.status,
    order.payment_method,
    order.reference ?? '',
    (order.total_centavos / 100).toFixed(2),
    order.items.map((i) => `${i.qty}x ${i.name}`).join('; '),
  ])

  const csv = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename)
}

export function exportInventoryXlsx(
  ingredients: Ingredient[],
  filename = 'wegs-inventory-report.xlsx',
): void {
  const data = ingredients.map((item) => ({
    Name: item.name,
    Stock: item.stock,
    Unit: item.unit,
    'Low Level': item.low_level,
    Status: isLowStock(item) ? 'Low Stock' : 'OK',
  }))

  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory')
  XLSX.writeFile(workbook, filename)
}

export function exportInventoryPdf(
  ingredients: Ingredient[],
  filename = 'wegs-inventory-report.pdf',
): void {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text('Wegs Cafe — Inventory Report', 14, 20)
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Generated: ${new Date().toLocaleString('en-PH')}`, 14, 27)

  const body = ingredients.map((item) => [
    item.name,
    String(item.stock),
    item.unit,
    String(item.low_level),
    isLowStock(item) ? 'Low Stock' : 'OK',
  ])

  autoTable(doc, {
    startY: 34,
    head: [['Ingredient', 'Stock', 'Unit', 'Low Level', 'Status']],
    body,
    headStyles: { fillColor: [217, 138, 60], textColor: [10, 10, 10] },
  })

  doc.save(filename)
}
