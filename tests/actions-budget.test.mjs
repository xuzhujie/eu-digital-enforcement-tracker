import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const root = new URL('..', import.meta.url)
const read = (relativePath) => fs.readFileSync(new URL(relativePath, root), 'utf8')

test('dashboard automation is bounded and does not rebuild no-op snapshots', () => {
  const update = read('.github/workflows/update-dashboard.yml')
  const ci = read('.github/workflows/ci.yml')

  assert.match(update, /cron:\s*['"]17 3 \* \* 1['"]/, 'snapshot updates should run weekly')
  assert.match(update, /concurrency:/, 'duplicate updates need a concurrency group')
  assert.match(update, /group:\s*enforcement-snapshot-update/, 'duplicate updates need a stable group')
  assert.match(update, /cancel-in-progress:\s*false/, 'duplicate updates must queue behind one run')
  assert.match(update, /timeout-minutes:\s*20/, 'source refreshes need a hard runtime cap')
  assert.ok(update.indexOf('run: npm ci') < update.indexOf('run: npm run import'), 'the importer needs the locked TypeScript parser')
  assert.ok(update.indexOf('id: change') < update.indexOf('run: npm test'), 'classify semantic changes before tests')
  assert.doesNotMatch(ci, /run: npm run import/, 'PR CI has no source checkouts; validate the committed snapshot instead')
  assert.match(update, /if:\s*steps\.change\.outputs\.changed == 'true'/, 'expensive validation and PR creation must be skipped for no-op runs')
  assert.doesNotMatch(update, /\* \* 1-5/, 'the old weekday schedule must be removed')
  assert.doesNotMatch(ci, /^\s*push:\s*$/m, 'post-merge CI should not duplicate the Pages build')
})

test('GDPR online update policy publishes a reviewed reference layer without private raw input', () => {
  const policy = read('docs/gdpr-online-update.md')
  assert.match(policy, /公开参考层/)
  assert.match(policy, /data\/gdpr-reference\.json/)
  assert.match(policy, /固定 commit|fixed commit/i)
  assert.match(policy, /license|许可/i)
  assert.match(policy, /public build|公开构建/i)
  assert.match(policy, /human|人工|review|审核/i)
  assert.match(policy, /secret|凭证/i)
})

test('manual snapshot dry run cannot open an update PR', () => {
  const update = read('.github/workflows/update-dashboard.yml')
  assert.match(update, /dry_run:\s*\n\s+description:[^\n]+\n\s+type: boolean\n\s+default: false/)
  assert.match(update, /name: Open update pull request\n\s+if:[^\n]*changed == 'true' && !inputs\.dry_run/)
})
