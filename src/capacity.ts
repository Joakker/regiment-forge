import { commandRoles, type CommandRole, type BaseSize, type Unit } from './types/Unit.ts'

export const paper = { width: 210, height: 297, margin: 10 }
const usableWidth = paper.width - 2 * paper.margin
const usableHeight = paper.height - 2 * paper.margin

export function sheetLayout([width, depth]: BaseSize) {
  return { capacity: Math.floor(usableWidth / width) * Math.floor(usableHeight / depth) }
}

export type Placement = { unit: Unit, role?: CommandRole, x: number, y: number }

export function projectPages(units: Unit[]) {
  const pages: Placement[][] = [[]]
  let x = 0
  let y = 0
  let rowDepth = 0
  for (const unit of units) {
    const [width, depth] = unit.baseSize
    const command = commandRoles.filter(role => unit.command?.[role.key])
    for (let i = 0; i < unit.quantity; i++) {
      // Keep cut lines straight by sharing rows only between bases of equal depth.
      if (depth !== rowDepth || x + width > usableWidth) {
        y += rowDepth
        rowDepth = depth
        x = 0
      }
      if (y + depth > usableHeight) {
        pages.push([])
        y = 0
      }
      pages[pages.length - 1].push({unit, role: command[i], x: paper.margin + x, y: paper.margin + y})
      x += width
    }
  }
  return pages
}

