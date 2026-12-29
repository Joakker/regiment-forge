import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate'
import { baseLimits, validDimension } from './capacity.ts'
import { commandRoles, type Unit } from './types/Unit.ts'

const roles = ['soldierImage', 'championImage', 'musicianImage', 'bannerImage', 'backImage'] as const
const formats = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml' }
const maxBytes = 100 * 1024 * 1024
const maxManifest = 2 * 1024 * 1024
const tooLarge = 'Project exceeds the 100 MB archive or 2 MB manifest limit.'

export interface Project {
  units: Unit[]
  selected: number
  optimize?: boolean
}

function checkProject({units, selected, optimize}: Project) {
  if (optimize !== undefined && typeof optimize !== 'boolean') throw Error('Invalid layout setting.')
  const ids = new Set<number>()
  let count = 0
  if (!Array.isArray(units) || !units.length) throw Error('No units found.')
  for (const u of units) {
    if (!Number.isSafeInteger(u.id) || u.id < 1 || u.id > 2147483647 || ids.has(u.id)
      || !Array.isArray(u.baseSize) || u.baseSize.length !== 2
      || !validDimension(u.baseSize[0], baseLimits(u).maxWidth)
      || !validDimension(u.baseSize[1], baseLimits(u).maxDepth)
      || (u.customBase !== undefined && typeof u.customBase !== 'boolean')
      || !Number.isInteger(u.quantity) || u.quantity < 1 || u.quantity > 500
      || typeof u.name !== 'string' || typeof u.stats !== 'string'
      || ![u.showName,u.showStats,u.showCutLines].every(value => typeof value === 'boolean')
      || (u.papercraft !== undefined && typeof u.papercraft !== 'boolean')
      || (u.figureHeight !== undefined && (!Number.isInteger(u.figureHeight) || u.figureHeight < 10 || u.figureHeight > 100))
      || !roles.every(key => (key === 'backImage' && u[key] === undefined) || u[key] === null || typeof u[key] === 'string')) {
      throw Error('Invalid unit data in project.')
    }
    if (u.command !== undefined && (!u.command || typeof u.command !== 'object'
      || Array.isArray(u.command)
      || Object.entries(u.command).some(([key, value]) =>
        typeof value !== 'boolean' || !commandRoles.some(role => role.key === key))
      || commandRoles.filter(role => u.command?.[role.key]).length > u.quantity)) {
      throw Error('Invalid command group in project.')
    }
    const stats = u.commandStats
    if (stats !== undefined && (!stats || typeof stats !== 'object' || Array.isArray(stats)
      || Object.entries(stats).some(([key, value]) =>
        typeof value !== 'string' || !commandRoles.some(role => role.key === key)))) {
      throw Error('Invalid command stats in project.')
    }
    ids.add(u.id)
    count += u.quantity
  }
  if (!ids.has(selected)) throw Error('Invalid active unit.')
  if (count > 10000) throw Error('Projects support up to 10,000 tokens.')
}

export async function saveProject(project: Project) {
  checkProject(project)
  const files: Zippable = {}
  const paths = new Map<string, string>()
  const units = project.units.map(unit => ({...unit}))
  let size = 0
  for (const unit of units) {
    for (const key of roles) {
      const source = unit[key]
      if (source == null) continue
      let path = paths.get(source)
      if (!path) {
        const response = await fetch(source)
        const mime = response.headers.get('content-type')?.split(';')[0]
        const ext = Object.keys(formats).find(k => formats[k as keyof typeof formats] === mime)
        if (!response.ok || !ext) throw Error('Unsupported artwork. Use PNG, JPEG or WebP.')
        path = 'images/' + (paths.size + 1) + '.' + ext
        const bytes = new Uint8Array(await response.arrayBuffer())
        size += bytes.length
        if (size > maxBytes) throw Error(tooLarge)
        files[path] = [bytes, {level: ext === 'svg' ? 6 : 0}]
        paths.set(source, path)
      }
      unit[key] = path
    }
  }
  const manifest = strToU8(JSON.stringify({version: 1, optimize: project.optimize, selected: project.selected, units}, null, 2))
  if (manifest.length > maxManifest || size + manifest.length > maxBytes) throw Error(tooLarge)
  files['manifest.json'] = manifest
  const bytes = zipSync(files)
  if (bytes.length > maxBytes) throw Error(tooLarge)
  return new Blob([new Uint8Array(bytes)], {type:'application/zip'})
}

function imageUrl(bytes: Uint8Array, mime: string) {
  let encoded = ''
  // Multiples of three keep base64 padding confined to the last chunk.
  for (let i = 0; i < bytes.length; i += 24576) {
    encoded += btoa(String.fromCharCode(...bytes.subarray(i, i + 24576)))
  }
  return 'data:' + mime + ';base64,' + encoded
}

export async function loadProject(file: Blob): Promise<Project> {
  if (file.size > maxBytes) throw Error(tooLarge)
  let size = 0
  const names = new Set<string>()
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter({name, originalSize}) {
      if (name !== 'manifest.json' && !/^images\/[\w.-]+\.(png|jpg|webp|svg)$/.test(name)) return false
      if (names.has(name)) throw Error('Duplicate file in project.')
      names.add(name)
      size += originalSize
      if (size > maxBytes || (name === 'manifest.json' && originalSize > maxManifest)) throw Error(tooLarge)
      return true
    }
  })
  if (!files['manifest.json']) throw Error('Missing manifest.json.')
  const project = JSON.parse(strFromU8(files['manifest.json']))
  if (project?.version !== 1) throw Error('Unsupported project version.')
  checkProject(project)
  const images = new Map<string, string>()
  for (const unit of project.units as Unit[]) {
    for (const key of roles) {
      const path = unit[key]
      if (path == null) continue
      if (!names.has(path) || !path.startsWith('images/')) throw Error('Missing project artwork.')
      let url = images.get(path)
      if (!url) {
        const extension = path.split('.').pop() as keyof typeof formats
        url = imageUrl(files[path], formats[extension])
        if (typeof Image !== 'undefined') {
          const image = new Image()
          image.src = url
          await image.decode()
        }
        images.set(path, url)
      }
      unit[key] = url
    }
  }
  return {units: project.units, selected: project.selected,
    ...(project.optimize !== undefined && {optimize:project.optimize})}
}





