import type { BaseSize } from './types/Unit'

export function sheetLayout([width, depth]: BaseSize) {
  const pageWidth = 210
  const pageHeight = 297
  const margin = 10
  const columns = Math.floor((pageWidth - 2 * margin) / width)
  const rows = Math.floor((pageHeight - 2 * margin) / depth)
  return { pageWidth, pageHeight, margin, columns, capacity: columns * rows }
}
