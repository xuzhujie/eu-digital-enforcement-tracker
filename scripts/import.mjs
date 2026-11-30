import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { stageDsa } from './adapters/dsa.mjs'
import { inspectSources } from './adapters/read-only.mjs'
import { importSnapshot, loadCurrentSnapshot, loadManifest, loadSeed, writeSnapshot } from './lib/snapshot.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const failArg = process.argv.find((arg) => arg.startsWith('--fail='))
const failSourceIds = failArg ? failArg.slice('--fail='.length).split(',').filter(Boolean) : []
const previous = loadCurrentSnapshot()
const manifest = loadManifest()
const adapterChecks = inspectSources(manifest, ROOT)
const dsaCheck = adapterChecks.find(item => item.sourceId === 'dsa')
const dsa = stageDsa({ source: manifest.find(source => source.id === 'dsa'), root: ROOT, previous,
  seed: loadSeed(), checks: dsaCheck, fail: failSourceIds.includes('dsa') })
dsaCheck.ingestion = { state: dsa.state, reason: dsa.reason ?? null, accepted: dsa.rows.cases.length, pendingCount: dsa.pendingCount }
fs.mkdirSync(path.join(ROOT, 'data/staging'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'data/staging/adapter-checks.json'), `${JSON.stringify(adapterChecks, null, 2)}\n`)
const result = importSnapshot({ failSourceIds: failSourceIds.filter(id => id !== 'dsa'), previous, dsa })
writeSnapshot(result.snapshot)
fs.writeFileSync(path.join(ROOT, 'data/staging/diff.json'), `${JSON.stringify(result.diff, null, 2)}\n`)
console.log(JSON.stringify({
  status: result.snapshot.meta.importStatus,
  snapshotId: result.snapshot.meta.snapshotId,
  snapshotHash: result.snapshot.meta.snapshotHash,
  diff: result.diff,
  validation: result.validation,
  finesDecided: result.metrics.finesDecided,
  failedSources: [...new Set([...failSourceIds, ...(dsa.state === 'stale' ? ['dsa'] : [])])],
  adapterChecks: {
    total: adapterChecks.length,
    readable: adapterChecks.filter((item) => item.ok).length,
    blocked: adapterChecks.filter((item) => !item.ok && !item.excluded).map((item) => item.sourceId),
    excluded: adapterChecks.filter((item) => item.excluded).map((item) => item.sourceId),
  },
}, null, 2))
