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
