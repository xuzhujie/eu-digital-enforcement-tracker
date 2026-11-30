import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { importSnapshot } from '../scripts/lib/snapshot.mjs'
import { inspectSource } from '../scripts/adapters/read-only.mjs'

const root = new URL('..', import.meta.url)

test('public GDPR reference data is committed separately from the private workbook path', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('../data/source-manifest.json', import.meta.url), 'utf8'))
  const source = manifest.find((item) => item.id === 'gdpr-fine-summary')
  assert.equal(source.publicBuild, true)
  assert.equal(source.publicDataPolicy, 'public_reference')
  assert.equal(source.publicDataEntry, 'data/gdpr-reference.json')
  assert.equal(source.recordCount, 3202)
  assert.equal(source.caseCount, 1)
  const check = inspectSource(source, root.pathname)
  assert.equal(check.excluded, false)
  assert.equal(check.adapter, 'checked-in-public-reference')
  assert.equal(check.entries[0].path, 'data/gdpr-reference.json')
  assert.equal(check.ok, true)

  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const oneAndOne = snapshot.cases.find((item) => item.id === 'gdpr-1and1-telecom')
  assert.equal(oneAndOne.publicOrigin, 'independent_official')
  assert.equal(oneAndOne.publicOriginSourceId, 'gdpr-fine-summary')
  assert.deepEqual(oneAndOne.sourceIds, [])
  assert.equal(snapshot.referenceRecords.length, 3202)
  assert.equal(snapshot.referenceRecords.some((item) => item.etid === 'ETid-128'), true)
  assert.equal(snapshot.cases.some((item) => /ETid-63|Haga Hospital/i.test(JSON.stringify(item))), false)
  assert.equal(snapshot.cases.some((item) => item.rawPath.includes('new_data_download') || item.rawPath.includes('gdpr_official_v2')), false)

  const publicSnapshotText = fs.readFileSync(new URL('../public/data/current-snapshot.json', import.meta.url), 'utf8')
  assert.match(publicSnapshotText, /"referenceMeta"/)
  assert.match(publicSnapshotText, /"etid": "ETid-128"/)
  assert.doesNotMatch(JSON.stringify(snapshot.cases), /Haga Hospital|new_data_download|gdpr_official_v2/)
})
