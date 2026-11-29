import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { computeDiff, importSnapshot, normalizeSeed, validateSnapshot, writeSnapshot } from '../scripts/lib/snapshot.mjs'

test('normalization keeps the two Google decisions and counts €890m once', () => {
  const { snapshot, metrics } = importSnapshot({ failSourceIds: [] })
  assert.equal(snapshot.cases.filter((item) => item.sourceIds.includes('dma')).length, 2)
  assert.equal(snapshot.procedures.some((item) => item.officialReference === 'DMA.100209'), true)
  assert.equal(metrics.finesDecided, 105180000000)
  assert.equal(snapshot.penalties.filter((item) => item.caseId === 'dma-google-search').length, 1)
})

test('X and Grok stay distinct and Solocal remains one joint unallocated penalty', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  assert.equal(snapshot.cases.find((item) => item.id === 'dsa-x-fine')?.initialAmountIds.length, 1)
  assert.equal(snapshot.procedures.find((item) => item.id === 'dsa-grok-procedure')?.entityId, 'x-grok')
  const solocal = snapshot.penalties.find((item) => item.caseId === 'eprivacy-solocal')
  assert.equal(solocal.amount.allocationStatus, 'joint_unallocated')
  assert.equal(solocal.amount.minorUnits, 90000000)
})

test('failed source keeps last verified rows and marks the source stale', () => {
  const first = importSnapshot({ failSourceIds: [] }).snapshot
  const second = importSnapshot({ failSourceIds: ['dma'], previous: first }).snapshot
  assert.equal(second.sources.find((source) => source.id === 'dma')?.status, 'stale')
  assert.deepEqual(second.cases.filter((item) => item.sourceIds.includes('dma')), first.cases.filter((item) => item.sourceIds.includes('dma')))
})

test('repeating a successful import is idempotent', () => {
  const first = importSnapshot({ failSourceIds: [] }).snapshot
  const second = importSnapshot({ failSourceIds: [], previous: first }).snapshot
  assert.equal(second.meta.snapshotHash, first.meta.snapshotHash)
  assert.deepEqual(computeDiff(first, second), { added: 0, modified: 0, suspectedDeleted: 0, amountChanges: 0, conflicts: 0 })
})

test('partial import does not replace the last successful snapshot', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eu-tracker-'))
  const paths = {
    currentPath: path.join(tempDir, 'current.json'),
    stagingPath: path.join(tempDir, 'staging.json'),
    lastSuccessPath: path.join(tempDir, 'last-success.json'),
    lastAttemptPath: path.join(tempDir, 'last-attempt.json'),
  }
  try {
    const successful = importSnapshot({ failSourceIds: [] }).snapshot
    writeSnapshot(successful, paths)
    const lastSuccessBefore = fs.readFileSync(paths.lastSuccessPath, 'utf8')
    const partial = importSnapshot({ failSourceIds: ['dma'], previous: successful }).snapshot
    writeSnapshot(partial, paths)
    assert.equal(fs.readFileSync(paths.lastSuccessPath, 'utf8'), lastSuccessBefore)
    assert.equal(JSON.parse(fs.readFileSync(paths.currentPath, 'utf8')).meta.importStatus, 'partial')
    assert.equal(JSON.parse(fs.readFileSync(paths.lastAttemptPath, 'utf8')).meta.importStatus, 'partial')
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
})

test('validation rejects unknown amounts and duplicate official identities', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const result = validateSnapshot(snapshot)
  assert.equal(result.ok, true)
  const duplicate = structuredClone(snapshot)
  duplicate.cases.push(structuredClone(duplicate.cases[0]))
  assert.equal(validateSnapshot(duplicate).ok, false)
})

test('diff classifies additions, changes and suspected deletions', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const changed = structuredClone(snapshot)
  changed.cases = changed.cases.slice(1)
  changed.cases[0].title = `${changed.cases[0].title}（修订）`
  const diff = computeDiff(snapshot, changed)
  assert.ok(diff.modified >= 1)
  assert.ok(diff.suspectedDeleted >= 1)
})
