import test from 'node:test'
import assert from 'node:assert/strict'
import { importSnapshot } from '../scripts/lib/snapshot.mjs'
import { filterSnapshot, buildMetrics, buildTrendSeries, formatMoney, parseQuery, serializeQuery, exportFiltered } from '../scripts/lib/analytics.mjs'

test('URL filters round-trip without losing cross-filter state', () => {
  const filters = { language: 'en', source: 'eprivacy', regulation: 'DMA', authority: 'ec', country: 'EU', subject: 'Google', status: 'final', year: '2026', query: '', view: 'cases', caseId: '' }
  assert.deepEqual(parseQuery(serializeQuery(filters)), filters)
  assert.equal(parseQuery('?lang=en&regulation=DMA').language, 'en')
})

test('source selection filters the same metrics and rows as the sidebar intent', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const filters = { language: 'zh', source: 'eprivacy', regulation: 'all', authority: 'all', country: 'all', subject: 'all', status: 'all', year: 'all', query: '', view: 'all', caseId: '' }
  const filtered = filterSnapshot(snapshot, filters)
  const metrics = buildMetrics(filtered, snapshot)
  assert.deepEqual(filtered.cases.map((item) => item.id), ['eprivacy-solocal'])
  assert.equal(metrics.cases, 1)
  assert.equal(metrics.finesDecided, 90000000)
  assert.equal(formatMoney(metrics.finesDecided, metrics.finesCurrency), '€900,000')
  assert.equal(filtered.events.length, 2)
  assert.match(exportFiltered(snapshot, filters), /"source": "eprivacy"/)
})

test('independently verified GDPR decisions remain reachable without private rows', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const filters = { language: 'zh', source: 'gdpr-fine-summary', regulation: 'all', authority: 'all', country: 'all', subject: 'all', status: 'all', year: 'all', query: '', view: 'all', caseId: '' }
  const filtered = filterSnapshot(snapshot, filters)
  assert.deepEqual(filtered.cases.map((item) => item.id), ['gdpr-1and1-telecom'])
  assert.equal(filtered.cases[0].sourceIds.length, 0)
  assert.equal(filtered.cases[0].publicOriginSourceId, 'gdpr-fine-summary')
})

test('filters drive cases, event counts and fine totals together', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const filtered = filterSnapshot(snapshot, { regulation: 'DMA', authority: 'all', country: 'all', subject: 'all', status: 'all', year: '2026', query: '', view: 'all', caseId: '' })
  const metrics = buildMetrics(filtered, snapshot)
  assert.equal(filtered.cases.length, 2)
  assert.equal(metrics.finesDecided, 89000000000)
  assert.ok(metrics.events >= 3)
})

test('joint and effective amount rules prevent double counting', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const metrics = buildMetrics(filterSnapshot(snapshot, { regulation: 'all', authority: 'all', country: 'all', subject: 'all', status: 'all', year: 'all', query: '', view: 'all', caseId: '' }), snapshot)
  assert.equal(metrics.finesDecided, 105180000000)
})

test('1&1 keeps the initial decision and court-effective amount in one chain', () => {
  const { snapshot, metrics } = importSnapshot({ failSourceIds: [] })
  const caseRecord = snapshot.cases.find((item) => item.id === 'gdpr-1and1-telecom')
  const decisions = snapshot.decisions.filter((item) => item.caseId === caseRecord.id)
  const penalties = snapshot.penalties.filter((item) => item.caseId === caseRecord.id)
  assert.equal(caseRecord.officialReference, '29 OWi 1/20')
  assert.equal(decisions.length, 2)
  assert.deepEqual(penalties.map((item) => [item.amount.stage, item.amount.minorUnits, item.amount.countable]), [
    ['initial', 955000000, false],
    ['effective', 90000000, true],
  ])
  assert.equal(metrics.finesDecided, 105180000000)
  assert.ok(snapshot.evidence.find((item) => item.url.includes('nrwe.justiz.nrw.de')))
})

test('export preserves current filters and filtered rows', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const filters = { regulation: 'DSA', authority: 'all', country: 'all', subject: 'X', status: 'all', year: 'all', query: '', view: 'cases', caseId: '' }
  const csv = exportFiltered(snapshot, filters)
  assert.match(csv, /"filters"/)
  assert.match(csv, /dsa-x-fine/)
  assert.doesNotMatch(csv, /dma-google-search/)
  assert.match(csv, /"displayLocale": "zh"/)
})

test('English content remains searchable through the same snapshot', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const filtered = filterSnapshot(snapshot, { language: 'en', regulation: 'all', authority: 'all', country: 'all', subject: 'all', status: 'all', year: 'all', query: 'self-preferencing', view: 'cases', caseId: '' })
  assert.deepEqual(filtered.cases.map((item) => item.id), ['dma-google-search'])
})

test('trend series keeps empty years and separates decisions from procedures and follow-up', () => {
  const { snapshot } = importSnapshot({ failSourceIds: [] })
  const series = buildTrendSeries(snapshot.events, 2019, 2026)
  assert.deepEqual(series.map((bucket) => bucket.year), ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'])
  assert.deepEqual(series.find((bucket) => bucket.year === '2025'), {
    year: '2025',
    total: 5,
    procedures: 2,
    decisions: 3,
    followUps: 0,
    other: 0,
  })
  assert.deepEqual(series.find((bucket) => bucket.year === '2026'), {
    year: '2026',
    total: 9,
    procedures: 2,
    decisions: 2,
    followUps: 2,
    other: 3,
  })
})

test('coverage language distinguishes source health from enforcement coverage', async () => {
  const text = await import('node:fs/promises').then((fs) => fs.readFile(new URL('../src/lib/i18n.ts', import.meta.url), 'utf8'))
  assert.match(text, /不等于欧盟执法案件覆盖率/)
  assert.match(text, /not the share of all EU enforcement cases/)
})
