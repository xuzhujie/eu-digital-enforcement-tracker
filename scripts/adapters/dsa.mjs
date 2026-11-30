import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { resolveCheckout } from './read-only.mjs'

const entry = 'src/data/cases.ts'
const sourceId = 'dsa'
const prefix = 'dsa-upstream-'
const rowId = (upstreamId) => prefix + upstreamId
const keys = ['entities', 'legalBases', 'cases', 'decisions', 'penalties', 'events', 'remedies', 'evidence']
const emptyOverlay = () => Object.fromEntries(keys.map(key => [key, []]))

function readRows(filename) {
  const raw = fs.readFileSync(filename, 'utf8')
  const file = ts.createSourceFile(entry, raw, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  if (file.parseDiagnostics.length) throw new Error('invalid TypeScript syntax in DSA entry')
  const declarations = file.statements.filter(ts.isVariableStatement)
    .filter(statement => statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword))
    .flatMap(statement => [...statement.declarationList.declarations])
    .filter(decl => ts.isIdentifier(decl.name) && decl.name.text === 'cases')
  if (declarations.length !== 1 || !declarations[0].initializer || !ts.isArrayLiteralExpression(declarations[0].initializer)) {
    throw new Error('DSA entry must export a literal cases array')
  }
  const properties = (node) => {
    if (!ts.isObjectLiteralExpression(node)) throw new Error('unsupported item in DSA cases array')
    const fields = new Map()
    for (const property of node.properties) {
      if (!ts.isPropertyAssignment(property) || !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) {
        throw new Error('unsupported field syntax in DSA entry')
      }
      const key = property.name.text
      if (fields.has(key)) throw new Error('duplicate field in DSA entry')
      fields.set(key, property.initializer)
    }
    return fields
  }
  const string = (node) => node && ts.isStringLiteral(node) ? node.text : null
  return declarations[0].initializer.elements.map(node => {
    const fields = properties(node)
    const amount = fields.get('fine')
    const events = fields.get('events')
    return {
      id: string(fields.get('id')),
      caseId: string(fields.get('case_id')),
      category: string(fields.get('category')),
      openingDate: string(fields.get('first_date')),
      fine: amount && ts.isNumericLiteral(amount) ? Number(amount.text) : null,
      events: events && ts.isArrayLiteralExpression(events) ? events.elements.map(node => {
        const fields = properties(node)
        return { date: string(fields.get('date')), kind: string(fields.get('kind')) }
      }) : [],
    }
  })
}

function normalize(row, review) {
  const hasEvent = (kind, date) => row.events.some(event => event.kind === kind && event.date === date)
  const minorUnits = Math.round(row.fine * 100_000_000)
  if (row.caseId !== row.id || row.category !== 'decision' || row.fine !== review.fine.eurMillions ||
      !Number.isSafeInteger(minorUnits) || minorUnits <= 0 || !hasEvent('decision', review.fine.date) ||
      row.openingDate !== review.opening.date ||
      (review.commitment && !hasEvent('remedy', review.commitment.date))) {
    throw new Error('upstream facts disagree with reviewed official evidence')
  }
  const id = rowId(row.id)
  const entityId = id + '-entity'
  const legalId = id + '-legal'
  const fineId = id + '-fine'
  const evidence = (suffix, record, title) => ({ id: id + '-evidence-' + suffix,
    url: record.url, publishedDate: record.date, title, publisher: 'European Commission',
    excerpt: '', verifiedAt: review.verifiedAt, status: 'verified' })
  const evOpening = evidence('opening', review.opening, 'Commission opens formal DSA proceedings against ' + review.brand)
  const evFine = evidence('fine', review.fine, 'Commission fines ' + review.brand + ' under the DSA')
  const evCommitment = review.commitment && evidence('commitments', review.commitment, 'Commission makes ' + review.brand + ' commitments binding')
  const openEvent = { id: id + '-opening', caseId: id, date: row.openingDate, label: '启动 DSA 正式程序', kind: 'procedure', description: '', evidenceIds: [evOpening.id] }
  const fineText = '€' + row.fine + 'm'
  const fineEvent = { id: id + '-decision', caseId: id, date: review.fine.date, label: fineText + ' 罚款决定', kind: 'decision', description: '', evidenceIds: [evFine.id] }
  const commitmentEvent = evCommitment && { id: id + '-commitments', caseId: id, date: review.commitment.date, label: '承诺具有约束力', kind: 'remedy', description: '', evidenceIds: [evCommitment.id] }
  const events = [openEvent, ...(commitmentEvent ? [commitmentEvent] : []), fineEvent]
  const sources = [sourceId]
  const evidenceRows = [evOpening, ...(evCommitment ? [evCommitment] : []), evFine]
  return {
    entities: [{ id: entityId, legalName: review.brand, brand: review.brand, aliases: [] }],
    legalBases: [{ id: legalId, label: 'DSA Arts. ' + review.articles, family: 'DSA', provision: 'Regulation (EU) 2022/2065, Articles ' + review.articles, jurisdiction: 'EU', sourceUrl: 'https://eur-lex.europa.eu/eli/reg/2022/2065/oj' }],
    cases: [{ id, recordKind: 'case', sourceIds: sources, authorityId: 'ec', country: 'European Union', countryCode: 'EU',
      entityId, title: review.title.zh, officialReference: null, rawRecordId: row.id, rawPath: entry,
      status: 'remedy', legalBasisIds: [legalId], decisionDate: fineEvent.date, publicationDate: evFine.publishedDate,
      verifiedAt: review.verifiedAt, summary: review.summary.zh, initialAmountIds: [fineId],
      eventIds: events.map(event => event.id), evidenceIds: evidenceRows.map(row => row.id),
      publicOrigin: 'source_snapshot',
      identityNote: 'EC + upstream record ID; legal addressee and official docket not established by the cited notice.' }],
    decisions: [{ id: id + '-fine-decision', caseId: id, kind: 'decision', date: fineEvent.date, label: fineEvent.label, amountIds: [fineId], evidenceIds: [evFine.id] },
      ...(commitmentEvent ? [{ id: id + '-commitment-decision', caseId: id, kind: 'remedy', date: commitmentEvent.date, label: commitmentEvent.label, amountIds: [], evidenceIds: [evCommitment.id] }] : [])],
    penalties: [{ id: fineId, caseId: id, amount: { currency: 'EUR', minorUnits, display: fineText, stage: 'initial', countable: true, allocationStatus: 'exact', label: 'Commission fine decision' }, decisionDate: fineEvent.date, currentStatus: 'remedy', sourceIds: sources }],
    events,
    remedies: commitmentEvent ? [{ id: id + '-commitment-measure', caseId: id, label: commitmentEvent.label, status: 'binding', date: commitmentEvent.date, evidenceIds: [evCommitment.id] }] : [],
    evidence: evidenceRows,
  }
}

function previousOverlay(previous) {
  const output = emptyOverlay()
  output.cases = (previous?.cases ?? []).filter(item => item.id.startsWith(prefix) && item.sourceIds.includes(sourceId) && item.rawPath === entry)
  const ids = new Set(output.cases.map(item => item.id))
  for (const key of ['decisions', 'penalties', 'events', 'remedies']) output[key] = (previous?.[key] ?? []).filter(item => ids.has(item.caseId))
  for (const [key, idsFor] of [
    ['entities', item => [item.entityId]], ['legalBases', item => item.legalBasisIds], ['evidence', item => item.evidenceIds],
  ]) {
    const related = new Set(output.cases.flatMap(idsFor))
    output[key] = (previous?.[key] ?? []).filter(item => related.has(item.id))
  }
  return output
}

export function stageDsa({ source, root, previous, seed, checks, fail = false }) {
  const previousRows = previousOverlay(previous)
  const fallback = (reason) => ({ state: 'stale', reason, rows: previousRows, pendingCount: null,
    texts: Object.fromEntries(previousRows.cases.flatMap(item => {
      const localized = previous?.translations?.records?.cases?.[item.id]
      return localized ? [[item.id, localized]] : []
    })) })
  if (source.publicBuild === false || source.publicDataPolicy === 'private_excluded') {
    return { state: 'excluded', rows: emptyOverlay(), texts: {}, pendingCount: null }
  }
  if (fail || !checks?.ok) return fallback('manifested DSA source entries unavailable')
  const reviewed = JSON.parse(fs.readFileSync(path.join(root, 'data/dsa-reviewed.json'), 'utf8'))
  try {
    const rows = readRows(path.join(resolveCheckout(source, root), entry))
    const ids = rows.map(row => row.id)
    if (ids.some(id => !id) || new Set(ids).size !== ids.length) throw new Error('missing or duplicate upstream ID')
    if (previousRows.cases.some(item => !ids.includes(item.rawRecordId) || !Object.hasOwn(reviewed, item.rawRecordId))) {
      throw new Error('previously accepted DSA row missing; review required before removing it')
    }
    const output = emptyOverlay()
    const texts = {}
    const seeded = new Set(seed.cases.filter(item => item.sourceIds.includes(sourceId)).map(item => item.rawRecordId))
    for (const row of rows.filter(row => Object.hasOwn(reviewed, row.id))) {
      if (seeded.has(row.id)) continue
      const review = reviewed[row.id]
      const normalized = normalize(row, review)
      for (const key of keys) output[key].push(...normalized[key])
      texts[rowId(row.id)] = { title: review.title, summary: review.summary }
    }
    return { state: 'reviewed_subset', rows: output, texts, pendingCount: rows.filter(row => !seeded.has(row.id) && !Object.hasOwn(reviewed, row.id)).length }
  } catch (error) {
    return fallback(error.message)
  }
}
