import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { filterReferenceRecords } from '../scripts/lib/reference.mjs'
import { importSnapshot } from '../scripts/lib/snapshot.mjs'

const dataset = JSON.parse(fs.readFileSync(new URL('../data/gdpr-reference.json', import.meta.url), 'utf8'))

test('public GDPR reference dataset keeps the licensed ET index separate from official cases', () => {
  assert.equal(dataset.recordCount, 3202)
  assert.equal(dataset.records.length, 3202)
  assert.equal(dataset.records[0].etid, 'ETid-1')
  assert.equal(dataset.records.at(-1).etid, 'ETid-3202')
  assert.equal(dataset.license.spdx, 'CC-BY-NC-SA-4.0')
  assert.match(dataset.license.attribution, /enforcementtracker\.com, provided by CMS/)

  const { snapshot } = importSnapshot({ failSourceIds: [] })
  assert.equal(snapshot.referenceRecords.length, 3202)
  assert.equal(snapshot.cases.length, 6)
  assert.equal(snapshot.referenceMeta.datasetId, dataset.datasetId)
  assert.equal(snapshot.sources.find((source) => source.id === 'gdpr-fine-summary')?.publicBuild, true)
})

test('GDPR reference filters share the URL filter dimensions without changing official case totals', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const filtered = filterReferenceRecords(snapshot, {
    language: 'zh', source: 'gdpr-fine-summary', regulation: 'GDPR', authority: 'all',
    country: 'DE', subject: 'all', status: 'all', year: '2020', query: 'ETid-128', view: 'reference', caseId: '',
  })
  assert.equal(filtered.length, 1)
  assert.equal(filtered[0].etid, 'ETid-128')
  assert.equal(snapshot.cases.filter((item) => item.legalBasisIds.some((id) => snapshot.legalBases.find((basis) => basis.id === id)?.family === 'GDPR')).length, 2)
})
