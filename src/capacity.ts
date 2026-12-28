import { commandRoles, type CommandRole, type Unit } from './types/Unit.ts'

export const paper = { width: 210, height: 297, margin: 10 }
const usableWidth = paper.width - 2 * paper.margin
const usableHeight = paper.height - 2 * paper.margin

export function baseLimits(unit: Unit) {
  const height = unit.figureHeight ?? 32
  return {
    maxWidth: usableWidth,
    maxDepth: usableHeight - (unit.papercraft ? 2 * height : 0),
    maxHeight: Math.min(100, Math.floor((usableHeight - unit.baseSize[1]) / 2))
  }
}

export function validDimension(value: number, max: number) {
  return Number.isFinite(value) && value >= 10 && value <= max && Number.isInteger(value * 10)
}

export function sheetLayout(unit: Unit) {
  const [width, baseDepth] = unit.baseSize
  const height = unit.papercraft ? unit.figureHeight ?? 32 : 0
  const depth = baseDepth + 2 * height
  const tab = baseDepth / 2
  const folds = [tab, tab + height, tab + 2 * height]
  return { width, depth, height, tab, folds, capacity: Math.floor(usableWidth / width) * Math.floor(usableHeight / depth) }
}

export type Placement = { unit: Unit, role?: CommandRole, x: number, y: number }

export function projectPages(units: Unit[]) {
  const pages: Placement[][] = [[]]
  let x = 0
  let y = 0
  let rowDepth = 0
  for (const unit of units) {
    const {width, depth} = sheetLayout(unit)
    const command = commandRoles.filter(role => unit.command?.[role.key])
    for (let i = 0; i < unit.quantity; i++) {
      // Keep cut lines straight by sharing rows only between bases of equal depth.
      if (depth !== rowDepth || x + width > usableWidth) {
        y = Math.round((y + rowDepth) * 10) / 10
        rowDepth = depth
        x = 0
      }
      if (y + depth > usableHeight) {
        pages.push([])
        y = 0
      }
      pages[pages.length - 1].push({unit, role: command[i], x: paper.margin + x, y: paper.margin + y})
      x = Math.round((x + width) * 10) / 10
    }
  }
  return pages
}



