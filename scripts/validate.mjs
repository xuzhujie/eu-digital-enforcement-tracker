import { loadCurrentSnapshot, validateSnapshot } from './lib/snapshot.mjs'

const snapshot = loadCurrentSnapshot()
if (!snapshot) {
  console.error('No current snapshot. Run npm run import first.')
  process.exit(1)
}
const result = validateSnapshot(snapshot)
console.log(JSON.stringify({ snapshotId: snapshot.meta.snapshotId, ...result }, null, 2))
if (!result.ok) process.exit(1)
