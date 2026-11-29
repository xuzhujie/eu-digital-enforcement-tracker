import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { importSnapshot } from '../scripts/lib/snapshot.mjs'
import { inspectSource } from '../scripts/adapters/read-only.mjs'

const root = new URL('..', import.meta.url)

test('private GDPR input is excluded while the independently verified 1&1 case remains public', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('../data/source-manifest.json', import.meta.url), 'utf8'))
  const source = manifest.find((item) => item.id === 'gdpr-fine-summary')
  assert.equal(source.publicBuild, false)
  assert.equal(source.publicDataPolicy, 'private_excluded')
  assert.equal(source.recordCount, 0)
  assert.equal(source.caseCount, 1)
  const check = inspectSource(source, root.pathname)
  assert.equal(check.excluded, true)
  assert.equal(check.entries.length, 0)

  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const oneAndOne = snapshot.cases.find((item) => item.id === 'gdpr-1and1-telecom')
  assert.equal(oneAndOne.publicOrigin, 'independent_official')
  assert.equal(oneAndOne.publicOriginSourceId, 'gdpr-fine-summary')
  assert.deepEqual(oneAndOne.sourceIds, [])
  assert.equal(snapshot.cases.some((item) => /ETid-63|Haga Hospital/i.test(JSON.stringify(item))), false)
  assert.equal(snapshot.cases.some((item) => item.rawPath.includes('new_data_download') || item.rawPath.includes('gdpr_official_v2')), false)

  const publicSnapshotText = fs.readFileSync(new URL('../public/data/current-snapshot.json', import.meta.url), 'utf8')
  assert.doesNotMatch(publicSnapshotText, /ETid-63|Haga Hospital|new_data_download|gdpr_official_v2/)
})
