import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate'
import { loadProject, saveProject } from './src/project.ts'

const unit = {
  id: 2, name: 'Caballería', stats: 'M 8', quantity: 12, baseSize: [25,50],
  soldierImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
  championImage: null, musicianImage: null,
  bannerImage: 'data:image/svg+xml;base64,' + (await readFile(new URL('./src/knight.svg', import.meta.url))).toString('base64'),
  showStats: true, showName: false, showCutLines: true
}
const project = { units: [unit, {...unit, id: 7, baseSize: [40,20], name: '歩兵'}], selected: 7 }
const archive = await saveProject(project)
const files = unzipSync(new Uint8Array(await archive.arrayBuffer()))

test('preserves selection, artwork, settings and order', async () => {
  assert.deepEqual(await loadProject(archive), project)
  assert.deepEqual(Object.keys(files).sort(), ['images/1.png','images/2.svg','manifest.json'])
})

test('rejects incomplete archives and unsupported manifests', async () => {
  await assert.rejects(loadProject(new Blob([zipSync({})])), /manifest/)
  await assert.rejects(loadProject(new Blob([zipSync({'manifest.json':files['manifest.json']})])), /artwork/)
  const manifest = JSON.parse(strFromU8(files['manifest.json']))
  const open = () => loadProject(new Blob([zipSync({...files, 'manifest.json':strToU8(JSON.stringify(manifest))})]))
  manifest.version = 2
  await assert.rejects(open(), /version/)
  manifest.version = 1
  manifest.units[0].baseSize = [0,0]
  await assert.rejects(open(), /unit data/)
})

test('command roles survive ZIP reload and appear once across page breaks', async () => {
  const { projectPages } = await import('./src/capacity.ts')
  const command = {champion:true, musician:true, banner:true}
  const group = {...unit, command, championImage:unit.bannerImage, musicianImage:unit.soldierImage, quantity:80}
  const original = {units:[group, {...unit,id:9,command:{musician:true}}],selected:2}
  const loaded = await loadProject(await saveProject(original))
  assert.deepEqual(loaded,original)
  const pages = projectPages(loaded.units)
  assert.ok(pages.length > 1)
  const tokens = pages.flat()
  assert.equal(tokens.length,92)
  assert.deepEqual(tokens.filter(t=>t.role).map(t=>[t.unit.id,t.role.key]),
    [[2,'champion'],[2,'musician'],[2,'banner'],[9,'musician']])
  await assert.rejects(saveProject({units:[{...group,quantity:2}],selected:2}), /command group/)
})

test('command stats override unit stats independently and survive ZIP reload', async () => {
  const { commandRoles, tokenStats } = await import('./src/types/Unit.ts')
  const group = {...unit, command:{champion:true, musician:true, banner:true},
    commandStats:{champion:'M 8  A 3', musician:'M 8  A 1', banner:'M 8  A 2'}}
  const {units:[loaded]} = await loadProject(await saveProject({units:[group], selected:2}))
  assert.deepEqual(commandRoles.map(role => tokenStats(loaded,role)), ['M 8  A 3','M 8  A 1','M 8  A 2'])
  assert.equal(tokenStats(loaded), unit.stats)
  assert.equal(tokenStats(unit,commandRoles[0]), unit.stats)
  loaded.commandStats.champion = '  '
  loaded.stats = 'M 9'
  assert.equal(tokenStats(loaded,commandRoles[0]), 'M 9')
  assert.equal(tokenStats(loaded,commandRoles[1]), 'M 8  A 1')
  loaded.commandStats.banner = 42
  await assert.rejects(saveProject({units:[loaded], selected:2}), /command stats/)
})

test('standees preserve base dimensions, folds and artwork across mixed pages', async () => {
  const { sheetLayout, projectPages } = await import('./src/capacity.ts')
  const figure = {...unit, papercraft:true, figureHeight:32, backImage:unit.bannerImage, quantity:16}
  const original = {units:[figure,{...unit,id:6}],selected:2}
  const restored = await loadProject(await saveProject(original))
  assert.deepEqual(restored, original)
  const layout = sheetLayout(figure)
  assert.deepEqual(layout.folds,[25,57,89])
  assert.equal(layout.depth,114)
  assert.equal(layout.capacity,14)
  const pages = projectPages(restored.units)
  assert.equal(pages[0].length,14)
  assert.equal(pages.flat().length,28)
  for (const page of pages) {
    for (const [i, token] of page.entries()) {
      const {width,depth} = sheetLayout(token.unit)
      assert.ok(token.x + width <= 200 && token.y + depth <= 287)
      for (const prev of page.slice(0,i)) {
        const prevSize = sheetLayout(prev.unit)
        assert.ok(prev.x + prevSize.width <= token.x || prev.y + prevSize.depth <= token.y)
      }
    }
  }
  await assert.rejects(saveProject({units:[{...figure,figureHeight:150}],selected:2}), /Invalid unit/)
})

test('custom decimal bases fit A4 and survive project reload', async () => {
  const { sheetLayout, projectPages } = await import('./src/capacity.ts')
  const custom = {...unit, customBase:true, baseSize:[12.5,27.7], quantity:151}
  const project = {units:[custom], selected:2}
  assert.deepEqual(await loadProject(await saveProject(project)), project)
  assert.equal(sheetLayout(custom).capacity,150)
  assert.deepEqual(projectPages([custom]).map(page => page.length),[150,1])
  const folded = {...custom, papercraft:true, figureHeight:32, baseSize:[190,213]}
  assert.equal(sheetLayout(folded).capacity,1)
  await saveProject({units:[folded],selected:2})
  for (const baseSize of [[190.1,20],[20,213.1],[9.9,25],[20.01,25]]) {
    await assert.rejects(saveProject({units:[{...folded,baseSize}],selected:2}), /Invalid unit/)
  }
})

test('optimized layout rotates mixed sizes, saves paper and preserves every piece', async () => {
  const {projectPages, sheetLayout} = await import('./src/capacity.ts')
  const units = [[25,50],[40,20],[30,60]].map((baseSize,id) =>
    ({...unit, id:id+1, baseSize, quantity:12, command:{champion:true}}))
  const project = {units,selected:1,optimize:true}
  assert.deepEqual(await loadProject(await saveProject(project)), project)
  assert.equal(projectPages(units).length,2)
  const packed = projectPages(units,true)
  assert.equal(packed.length,1)
  assert.ok(packed.flat().some(piece => piece.rotated))
  const mixed = [...units,{...unit,id:4,baseSize:[22.5,38.2],papercraft:true,quantity:80}]
  for (const group of [units,mixed]) {
    const pages = projectPages(group,true)
    const identities = sheets => sheets.flat().map(t => t.unit.id + ':' + t.role?.key).sort()
    assert.deepEqual(identities(pages),identities(projectPages(group)))
    for (const page of pages) {
      const used = []
      for (const token of page) {
        const {width,depth} = sheetLayout(token.unit)
        const x = Math.round(token.x*10), y = Math.round(token.y*10)
        const right = x + Math.round((token.rotated ? depth : width)*10)
        const bottom = y + Math.round((token.rotated ? width : depth)*10)
        assert.ok(x>=100 && y>=100 && right<=2000 && bottom<=2870)
        for (const r of used) assert.ok(x>=r.right || y>=r.bottom || right<=r.x || bottom<=r.y)
        used.push({x,y,right,bottom})
      }
    }
  }
})
