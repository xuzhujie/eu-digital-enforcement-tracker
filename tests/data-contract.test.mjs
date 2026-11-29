import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const snapshotPath = new URL('../public/data/current-snapshot.json', import.meta.url)
const manifestPath = new URL('../data/source-manifest.json', import.meta.url)

test('snapshot contains all eleven sources and separated entity arrays', () => {
  assert.equal(fs.existsSync(snapshotPath), true)
  const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'))
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  assert.equal(snapshot.sources.length, 11)
  assert.ok(snapshot.translations?.records?.cases?.['dma-google-search']?.title?.en)
  assert.deepEqual(snapshot.sources.map((source) => source.id).sort(), manifest.map((source) => source.id).sort())
  for (const key of ['authorities', 'entities', 'legalBases', 'cases', 'procedures', 'decisions', 'penalties', 'events', 'evidence']) {
    assert.equal(Array.isArray(snapshot[key]), true, `${key} is an array`)
  }
})

test('source manifest records repository, entry, license, update method and status', () => {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  assert.equal(manifest.length, 11)
  for (const source of manifest) {
    assert.ok(Object.hasOwn(source, 'repository'))
    assert.ok(source.dataEntry)
    assert.ok(source.license)
    assert.ok(source.updateMethod)
    assert.ok(['connected', 'stale', 'limited', 'blocked'].includes(source.status))
  }
})
