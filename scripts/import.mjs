import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { inspectSources } from './adapters/read-only.mjs'
import { importSnapshot, loadCurrentSnapshot, loadManifest, writeSnapshot } from './lib/snapshot.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const failArg = process.argv.find((arg) => arg.startsWith('--fail='))
const failSourceIds = failArg ? failArg.slice('--fail='.length).split(',').filter(Boolean) : []
const previous = loadCurrentSnapshot()
const adapterChecks = inspectSources(loadManifest(), ROOT)
fs.mkdirSync(path.join(ROOT, 'data/staging'), { recursive: true })
fs.writeFileSync(path.join(ROOT, 'data/staging/adapter-checks.json'), `${JSON.stringify(adapterChecks, null, 2)}\n`)
const result = importSnapshot({ failSourceIds, previous })
writeSnapshot(result.snapshot)
fs.writeFileSync(path.join(ROOT, 'data/staging/diff.json'), `${JSON.stringify(result.diff, null, 2)}\n`)
console.log(JSON.stringify({
  status: result.snapshot.meta.importStatus,
  snapshotId: result.snapshot.meta.snapshotId,
  snapshotHash: result.snapshot.meta.snapshotHash,
  diff: result.diff,
  validation: result.validation,
  finesDecided: result.metrics.finesDecided,
  failedSources: failSourceIds,
  adapterChecks: {
    total: adapterChecks.length,
    readable: adapterChecks.filter((item) => item.ok).length,
    blocked: adapterChecks.filter((item) => !item.ok && !item.excluded).map((item) => item.sourceId),
    excluded: adapterChecks.filter((item) => item.excluded).map((item) => item.sourceId),
  },
}, null, 2))
