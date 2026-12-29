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

export type Placement = { unit: Unit, role?: CommandRole, rotated?: boolean, x: number, y: number }

function rowPages(units: Unit[]) {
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




// Integer tenths of a millimetre keep touching edges exact.
type Rect = { x: number, y: number, w: number, h: number }
type Piece = { token: Placement, w: number, h: number }

function subtract(free: Rect[], used: Rect) {
  const remaining: Rect[] = []
  const right = used.x + used.w
  const bottom = used.y + used.h
  for (const r of free) {
    const end = r.x + r.w
    const floor = r.y + r.h
    if (r.x >= right || r.y >= bottom || end <= used.x || floor <= used.y) {
      remaining.push(r)
      continue
    }
    // Maximal spaces can overlap, so split every intersected rectangle.
    if (used.x - r.x >= 100) remaining.push({...r, w:used.x - r.x})
    if (used.y - r.y >= 100) remaining.push({...r, h:used.y - r.y})
    if (end - right >= 100) remaining.push({...r, x:right, w:end - right})
    if (floor - bottom >= 100) remaining.push({...r, y:bottom, h:floor - bottom})
  }
  return remaining.filter((a,i) => !remaining.some((b,j) =>
    i !== j && a.x >= b.x && a.y >= b.y && a.x+a.w <= b.x+b.w && a.y+a.h <= b.y+b.h
    && (a.w !== b.w || a.h !== b.h || j < i)))
}

function fit(free: Rect[], piece: Piece, bottomFirst: boolean) {
  let best: (Rect & {rotated:boolean}) | undefined
  let score = Infinity
  for (const r of free) {
    for (const rotated of [false,true]) {
      const w = rotated ? piece.h : piece.w
      const h = rotated ? piece.w : piece.h
      const dx = r.w - w
      const dy = r.h - h
      if (dx < 0 || dy < 0) continue
      const cost = bottomFirst ? (r.y+h)*3000 + r.x : Math.min(dx,dy)*3000 + Math.max(dx,dy)
      if (cost < score) {
        score = cost
        best = {x:r.x,y:r.y,w,h,rotated}
      }
    }
  }
  return best
}

function pack(pieces: Piece[], bottomFirst: boolean) {
  const pages: Placement[][] = []
  const open = new Map<Placement[], Rect[]>()
  for (const piece of pieces) {
    let target: Placement[] | undefined
    let slot: ReturnType<typeof fit>
    for (const [page, free] of open) {
      slot = fit(free, piece, bottomFirst)
      if (slot) {
        target = page
        break
      }
    }
    if (!target) {
      target = []
      pages.push(target)
      const free = [{x:0, y:0, w:usableWidth*10, h:usableHeight*10}]
      open.set(target, free)
      slot = fit(free, piece, bottomFirst)
    }
    if (!slot) throw Error('Piece exceeds printable area.')
    target.push({...piece.token, rotated:slot.rotated, x:paper.margin + slot.x/10, y:paper.margin + slot.y/10})
    const next = subtract(open.get(target)!, slot)
    if (next.length) open.set(target, next)
    else open.delete(target)
  }
  return pages
}

function lastEdge(pages: Placement[][]) {
  return pages[pages.length-1].reduce((edge, token) => {
    const {width,depth} = sheetLayout(token.unit)
    return Math.max(edge, token.y + (token.rotated ? width : depth))
  }, 0)
}

export function projectPages(units: Unit[], optimize = false) {
  let best = rowPages(units)
  if (!optimize || !units.length) return best
  const pieces = best.flat().map(token => {
    const {width,depth} = sheetLayout(token.unit)
    return {token, w:Math.round(width*10), h:Math.round(depth*10)}
  })
  if (!pieces.length) return best
  for (const bottomFirst of [false,true]) {
    const rank = (p: Piece) => bottomFirst ? Math.max(p.w,p.h) : p.w*p.h
    const candidate = pack([...pieces].sort((a,b) => rank(b)-rank(a)), bottomFirst)
    if (candidate.length < best.length ||
        (candidate.length === best.length && lastEdge(candidate) < lastEdge(best))) best = candidate
  }
  return best
}
