import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { exportFiltered, parseQuery } from '../scripts/lib/analytics.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const temu = `{
  id: 'ec-temu-2024', case_id: 'ec-temu-2024',
  category: 'decision', fine: 200, first_date: '2024-10-31',
  events: [{ date: '2026-05-28', kind: 'decision' },
           { date: '2026-10-26', kind: 'remedy' },
           { date: '2026-11-17', kind: 'finding' }],
}`
const row = `{
  id: 'ec-aliexpress-2024', case_id: 'ec-aliexpress-2024',
  category: 'decision', fine: 550, first_date: '2024-03-14',
  last_verified_at: DATA_AS_OF,
  events: [{ date: '2026-07-20', kind: 'decision' },
           { date: '2025-06-18', kind: 'remedy' }],
}`

test('real DSA source identity changes the public snapshot once, and failed refresh preserves it', async (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-integration-'))
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }))
  for (const dir of ['data', 'public', 'scripts']) fs.cpSync(path.join(root, dir), path.join(temp, dir), { recursive: true })
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(temp, 'node_modules'), 'dir')
  const sourceRoot = path.join(temp, 'sources')
  const entries = path.join(sourceRoot, 'dsa/src/data')
  fs.mkdirSync(entries, { recursive: true })
  fs.writeFileSync(path.join(entries, 'exports.ts'), 'throw new Error("must never execute upstream code")')
  const cases = path.join(entries, 'cases.ts')
  const source = (...rows) => fs.writeFileSync(cases, `throw new Error('must not execute'); export const cases: DsaCase[] = [${rows.join(',')}];`)
  const read = (p) => JSON.parse(fs.readFileSync(path.join(temp, p), 'utf8'))
  const run = () => {
    execFileSync(process.execPath, ['scripts/import.mjs'], { cwd: temp, env: { ...process.env, SOURCE_ROOT: sourceRoot } })
    const snapshot = read('public/data/current-snapshot.json')
    return { snapshot, diff: read('data/staging/diff.json'), dsa: JSON.parse(exportFiltered(snapshot, parseQuery('?lang=en&source=dsa'))) }
  }
  // Start from just the seed, independent of the tracked release snapshot.
  fs.rmSync(path.join(temp, 'public/data/current-snapshot.json'))
  source()
  const before = run()
  assert.equal(before.dsa.metrics.cases, 1)
  assert.equal(before.dsa.metrics.finesDecided, 12000000000)
  source(row, "{ id: 'unverified-new', category: 'decision', fine: 42 }")
  const after = run()
  assert.equal(after.dsa.metrics.cases, 2)
  assert.equal(after.dsa.metrics.finesDecided, 67000000000)
  assert.equal(after.dsa.cases.filter(c => c.rawRecordId === 'ec-aliexpress-2024').length, 1)
  const frontendScript = ts.transpileModule(fs.readFileSync(path.join(root, 'src/lib/analytics.ts'), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
  }).outputText
  const frontend = await import('data:text/javascript;base64,' + Buffer.from(frontendScript).toString('base64'))
  const filters = frontend.parseQuery('?lang=en&source=dsa')
  assert.deepEqual(frontend.buildMetrics(frontend.filterSnapshot(after.snapshot, filters), after.snapshot), after.dsa.metrics)
  const renderedExport = JSON.parse(frontend.exportFiltered(after.snapshot, filters))
  assert.deepEqual(renderedExport.cases, after.dsa.cases)
  assert.deepEqual(renderedExport.penalties, after.dsa.penalties)
  const ali = after.dsa.cases.find(c => c.rawRecordId === 'ec-aliexpress-2024')
  assert.equal(after.dsa.penalties.filter(p => p.caseId === ali.id).length, 1)
  assert.ok(after.dsa.decisions.some(d => d.caseId === ali.id && d.kind === 'remedy' && d.amountIds.length === 0))
  assert.ok(after.diff.added > 0)
  source(row, "{ id: 'unverified-new', category: 'decision', fine: 42 }")
  const repeat = run()
  assert.equal(repeat.snapshot.meta.snapshotHash, after.snapshot.meta.snapshotHash)
  assert.equal(repeat.diff.added, 0)
  fs.appendFileSync(cases, '\n// formatting-only upstream change')
  assert.equal(run().snapshot.meta.snapshotHash, after.snapshot.meta.snapshotHash)
  // A previously accepted row disappearing or conflicting with official evidence must not silently remove/change it.
  for (const invalid of [[], [row.replace('550', '999')], [row, row]]) {
    source(...invalid)
    const stale = run()
    assert.equal(stale.snapshot.sources.find(s => s.id === 'dsa').status, 'stale')
    assert.equal(stale.dsa.metrics.finesDecided, 67000000000)
    assert.equal(stale.dsa.metrics.cases, 2)
    assert.equal(read('data/snapshots/last-success.json').meta.snapshotHash, after.snapshot.meta.snapshotHash)
  }
  fs.unlinkSync(cases)
  assert.equal(run().dsa.metrics.finesDecided, 67000000000)
  source(row, "{ id: 'unverified-new', category: 'decision', fine: 42 }")
  const recovered = run()
  assert.equal(recovered.snapshot.meta.snapshotHash, after.snapshot.meta.snapshotHash)
  assert.equal(recovered.diff.modified, 0)

  source(row, temu)
  const withTemu = run()
  assert.equal(withTemu.dsa.metrics.cases, 3)
  assert.equal(withTemu.dsa.metrics.finesDecided, 87000000000)
  const temuCase = withTemu.dsa.cases.find(c => c.rawRecordId === 'ec-temu-2024')
  assert.equal(withTemu.dsa.penalties.filter(p => p.caseId === temuCase.id).length, 1)
  assert.ok(withTemu.dsa.remedies.some(r => r.caseId === temuCase.id && r.status === 'approved_action_plan'))
  assert.ok(withTemu.dsa.decisions.some(d => d.caseId === temuCase.id && d.kind === 'remedy' && d.amountIds.length === 0))
  assert.equal(run().diff.added, 0)
})
