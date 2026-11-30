import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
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
  assert.equal(metrics.events, 2)
  assert.deepEqual(filtered.events.map(event => event.id).sort(), [
    'event-dma-google-play-decision', 'event-dma-google-search-decision',
  ])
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

test('year filters dated activity separately from case cohorts in dashboard and JSON', async () => {
  const snapshot = JSON.parse(fs.readFileSync(new URL('../public/data/current-snapshot.json', import.meta.url)))
  const script = ts.transpileModule(fs.readFileSync(new URL('../src/lib/analytics.ts', import.meta.url), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
  }).outputText
  const frontend = await import('data:text/javascript;base64,' + Buffer.from(script).toString('base64'))
  for (const year of ['2023', '2025', '2026']) {
    const filters = parseQuery(`?lang=en&source=dsa&regulation=DSA&subject=x&year=${year}`)
    const cli = JSON.parse(exportFiltered(snapshot, filters))
    const browser = JSON.parse(frontend.exportFiltered(snapshot, filters))
    const dashboard = frontend.filterSnapshot(snapshot, filters)
    assert.deepEqual(browser, { ...cli, exportedAt: browser.exportedAt })
    assert.deepEqual(browser.events, dashboard.events)
    assert.deepEqual(browser.metrics, frontend.buildMetrics(dashboard, snapshot))
    assert.ok(browser.events.every(event => event.date.startsWith(year)))
    assert.ok(browser.remedies.every(remedy => remedy.date.startsWith(year)))
    assert.equal(browser.cases.some(item => item.id === 'dsa-x-fine'), year === '2025')
    assert.equal(browser.penalties.some(item => item.caseId === 'dsa-x-fine'), year === '2025')
    assert.equal(browser.events.some(item => item.id === 'event-dsa-x-proceeding'), year === '2023')
    assert.equal(browser.events.some(item => item.id === 'event-dsa-x-remedy'), year === '2026')
    assert.equal(browser.remedies.some(item => item.caseId === 'dsa-x-fine'), year === '2026')
    if (year === '2025') assert.equal(browser.metrics.finesDecided, 12000000000)
    if (year === '2023') assert.equal(browser.metrics.finesDecided, 0)
  }
})

test('reduced fines stay in the original case cohort while appeal activity follows its own year', () => {
  const snapshot = JSON.parse(fs.readFileSync(new URL('../public/data/current-snapshot.json', import.meta.url)))
  const result = year => JSON.parse(exportFiltered(snapshot, parseQuery(`?source=gdpr-fine-summary&year=${year}`)))
  assert.equal(result('2019').metrics.finesDecided, 90000000)
  assert.equal(result('2020').metrics.finesDecided, 0)
  assert.ok(result('2020').events.some(item => item.caseId === 'gdpr-1and1-telecom' && item.date === '2020-11-11'))
})
