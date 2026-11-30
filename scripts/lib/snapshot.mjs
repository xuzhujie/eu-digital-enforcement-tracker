import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const MANIFEST_PATH = path.join(ROOT, 'data/source-manifest.json')
const SEED_PATH = path.join(ROOT, 'data/seed-records.json')
const TRANSLATIONS_PATH = path.join(ROOT, 'data/translations.json')
const GDPR_REFERENCE_PATH = path.join(ROOT, 'data/gdpr-reference.json')
const CURRENT_PATH = path.join(ROOT, 'public/data/current-snapshot.json')
const LAST_SUCCESS_PATH = path.join(ROOT, 'data/snapshots/last-success.json')
const LAST_ATTEMPT_PATH = path.join(ROOT, 'data/snapshots/last-attempt.json')

const COLLECTIONS = ['cases', 'procedures', 'decisions', 'penalties', 'events', 'remedies', 'recalls', 'evidence', 'referenceRecords']

export function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

export function loadSeed() {
  return readJson(SEED_PATH)
}

export function loadManifest() {
  return readJson(MANIFEST_PATH)
}

export function loadTranslations() {
  return readJson(TRANSLATIONS_PATH)
}

export function loadGdprReference() {
  return readJson(GDPR_REFERENCE_PATH)
}

function nowIso() {
  return new Date().toISOString()
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`
  }
  return JSON.stringify(value)
}

function hashSnapshot(snapshot) {
  const payload = { ...snapshot, meta: { ...snapshot.meta, snapshotHash: undefined, generatedAt: undefined, snapshotId: undefined } }
  return crypto.createHash('sha256').update(stableStringify(payload)).digest('hex').slice(0, 16)
}

function snapshotId(snapshot) {
  return `snapshot-${hashSnapshot(snapshot)}`
}

export function normalizeSeed(seed = loadSeed(), manifest = loadManifest(), options = {}) {
  const generatedAt = options.generatedAt ?? nowIso()
  const dataAsOf = options.dataAsOf ?? '2026-11-21'
  const gdprReference = options.gdprReference ?? loadGdprReference()
  const snapshot = {
    meta: {
      snapshotId: 'pending',
      generatedAt,
      dataAsOf,
      coverageCountries: 27,
      coverageStartYear: 2018,
      importStatus: options.importStatus ?? 'success',
      snapshotHash: 'pending',
      ...(options.previousSnapshotId ? { previousSnapshotId: options.previousSnapshotId } : {}),
    },
    translations: options.translations ?? loadTranslations(),
    sources: manifest.map((source) => ({ publicBuild: true, publicDataPolicy: 'public', ...source })),
    authorities: seed.authorities ?? [],
    entities: seed.entities ?? [],
    legalBases: seed.legalBases ?? [],
    cases: (seed.cases ?? []).map((item) => ({ recordKind: 'case', ...item })),
    procedures: seed.procedures ?? [],
    decisions: seed.decisions ?? [],
    penalties: seed.penalties ?? [],
    events: seed.events ?? [],
    remedies: seed.remedies ?? [],
    recalls: seed.recalls ?? [],
    evidence: seed.evidence ?? [],
    conflicts: seed.conflicts ?? [],
    coverageGaps: seed.coverageGaps ?? [],
    referenceMeta: {
      datasetId: gdprReference.datasetId,
      sourceId: gdprReference.sourceId,
      sourceUrl: gdprReference.sourceUrl,
      sourceSnapshotDate: gdprReference.sourceSnapshotDate,
      sourceCommit: gdprReference.sourceCommit,
      sourcePath: gdprReference.sourcePath,
      recordCount: gdprReference.recordCount,
      license: gdprReference.license,
      attribution: gdprReference.attribution,
      transformations: gdprReference.transformations,
      note: gdprReference.note,
    },
    referenceRecords: gdprReference.records ?? [],
  }
  snapshot.meta.snapshotHash = hashSnapshot(snapshot)
  snapshot.meta.snapshotId = snapshotId(snapshot)
  return snapshot
}

function sourceIdsForItem(snapshot, collection, item) {
  const linkedCase = item.caseId ? snapshot.cases.find((candidate) => candidate.id === item.caseId) : null
  if (linkedCase?.publicOrigin === 'independent_official') return []
  if (item.publicOrigin === 'independent_official') return []
  if (item.sourceIds) return item.sourceIds
  if (item.sourceId) return [item.sourceId]
  if (collection === 'decisions' || collection === 'penalties' || collection === 'events' || collection === 'remedies') {
    const caseId = item.caseId
    if (linkedCase?.publicOrigin === 'independent_official') return []
    if (linkedCase) return linkedCase.sourceIds
    const procedureId = item.procedureId
    const linkedProcedure = snapshot.procedures.find((candidate) => candidate.id === procedureId)
    if (linkedProcedure) return linkedProcedure.sourceIds
  }
  if (collection === 'evidence') {
    return snapshot.sources.filter((source) => item.url.includes(source.shortName.toLowerCase().replaceAll(' ', '-'))).map((source) => source.id)
  }
  return []
}

function mergeFailedSources(next, previous, failedSourceIds) {
  if (!previous) return next
  const result = structuredClone(next)
  for (const collection of COLLECTIONS) {
    result[collection] = result[collection].filter((item) => !sourceIdsForItem(result, collection, item).some((id) => failedSourceIds.includes(id)))
    const oldItems = previous[collection] ?? []
    for (const oldItem of oldItems) {
      if (sourceIdsForItem(previous, collection, oldItem).some((id) => failedSourceIds.includes(id))) result[collection].push(oldItem)
    }
  }
  for (const source of result.sources) {
    if (!failedSourceIds.includes(source.id)) continue
    const previousSource = previous.sources.find((candidate) => candidate.id === source.id)
    source.status = 'stale'
    source.note = `${source.note} 本次同步失败，继续使用上次验证通过快照。`
    if (previousSource?.lastSuccessfulAt) source.lastSuccessfulAt = previousSource.lastSuccessfulAt
    source.fetchedAt = nowIso().slice(0, 10)
  }
  result.meta.importStatus = 'partial'
  result.meta.previousSnapshotId = previous.meta.snapshotId
  result.meta.snapshotHash = hashSnapshot(result)
  result.meta.snapshotId = snapshotId(result)
  return result
}

function amountKey(amount) {
  return `${amount.currency}:${amount.minorUnits}:${amount.stage}:${amount.allocationStatus}`
}

function caseIdentity(item) {
  return item.officialReference ? `${item.authorityId}:${item.officialReference}` : item.id
}

export function validateSnapshot(snapshot) {
  const errors = []
  const warnings = []
  const sourceIds = new Set(snapshot.sources.map((source) => source.id))
  if (sourceIds.size !== 11) errors.push(`expected 11 unique sources, got ${sourceIds.size}`)

  const referenceRecords = snapshot.referenceRecords ?? []
  const referenceIds = new Set(referenceRecords.map((record) => record.etid))
  if (referenceIds.size !== referenceRecords.length) errors.push('duplicate GDPR reference ETid')
  if (snapshot.referenceMeta?.recordCount !== referenceRecords.length) errors.push('GDPR reference count mismatch')
  if (snapshot.referenceMeta?.license?.spdx !== 'CC-BY-NC-SA-4.0') errors.push('GDPR reference license metadata missing')

  const identities = new Set()
  for (const item of snapshot.cases) {
    const identity = caseIdentity(item)
    if (identities.has(identity)) errors.push(`duplicate case identity: ${identity}`)
    identities.add(identity)
    for (const sourceId of item.sourceIds) if (!sourceIds.has(sourceId)) errors.push(`unknown source ${sourceId} on ${item.id}`)
  }

  for (const penalty of snapshot.penalties) {
    const amount = penalty.amount
    if (!amount?.currency) errors.push(`missing currency on ${penalty.id}`)
    if (amount?.minorUnits !== null && (!Number.isInteger(amount?.minorUnits) || amount.minorUnits < 0)) errors.push(`invalid minor units on ${penalty.id}`)
    if (amount?.minorUnits === null && amount?.countable) errors.push(`unknown amount marked countable on ${penalty.id}`)
    if (amount?.stage === 'initial' && amount?.countable && snapshot.penalties.some((candidate) => candidate.caseId === penalty.caseId && candidate.amount.stage === 'effective' && candidate.amount.countable)) warnings.push(`initial amount also present for adjusted case ${penalty.caseId}`)
  }

  for (const item of snapshot.events) {
    if (!item.caseId && !item.procedureId) errors.push(`event without case or procedure: ${item.id}`)
  }
  for (const evidence of snapshot.evidence) {
    if (!evidence.url || !evidence.title || !evidence.verifiedAt) errors.push(`incomplete evidence: ${evidence.id}`)
  }

  const seenAmounts = new Set(snapshot.penalties.map((penalty) => `${penalty.caseId}:${amountKey(penalty.amount)}`))
  if (seenAmounts.size !== snapshot.penalties.length) warnings.push('duplicate penalty amount rows exist; case-level aggregation must dedupe them')
  return { ok: errors.length === 0, errors, warnings }
}

export function computeDiff(previous, next) {
  let added = 0
  let modified = 0
  let suspectedDeleted = 0
  let amountChanges = 0
  for (const collection of COLLECTIONS) {
    const before = new Map((previous?.[collection] ?? []).map((item) => [item.id, item]))
    const after = new Map((next?.[collection] ?? []).map((item) => [item.id, item]))
    for (const [id, item] of after) {
      if (!before.has(id)) added += 1
      else if (stableStringify(before.get(id)) !== stableStringify(item)) {
        modified += 1
        if (collection === 'penalties') amountChanges += 1
      }
    }
    for (const id of before.keys()) if (!after.has(id)) suspectedDeleted += 1
  }
  const conflicts = (next?.conflicts ?? []).filter((item) => item.status === 'open').length
  return { added, modified, suspectedDeleted, amountChanges, conflicts }
}

export function importSnapshot({ failSourceIds = [], previous = null, generatedAt, dsa } = {}) {
  const seed = loadSeed()
  const manifest = loadManifest()
  const translations = loadTranslations()
  if (dsa) {
    for (const [key, rows] of Object.entries(dsa.rows)) seed[key] = [...(seed[key] ?? []), ...rows]
    translations.records.cases = { ...translations.records.cases, ...dsa.texts }
    const source = manifest.find(source => source.id === 'dsa')
    if (dsa.state !== 'excluded') {
      source.loadedRecordCount = seed.cases.filter(row => row.sourceIds.includes('dsa')).length +
        seed.procedures.filter(row => row.sourceIds.includes('dsa')).length
      source.caseCount = seed.cases.filter(row => row.sourceIds.includes('dsa')).length
      source.note = dsa.state === 'stale' ? 'DSA 上游读取或校验失败；保留上次已核实记录。'
        : 'DSA 已接入经官方证据复核的子集；其余上游记录不代表已入库。'
      source.status = dsa.state === 'stale' ? 'stale' : 'limited'
    }
  }
  const base = normalizeSeed(seed, manifest, { generatedAt, translations,
    importStatus: dsa?.state === 'stale' ? 'partial' : 'success' })
  const snapshot = failSourceIds.length ? mergeFailedSources(base, previous, failSourceIds) : base
  const validation = validateSnapshot(snapshot)
  if (!validation.ok) throw new Error(validation.errors.join('; '))
  const penalties = new Map()
  for (const penalty of snapshot.penalties) {
    if (!penalty.amount.countable || penalty.amount.minorUnits === null) continue
    const existing = penalties.get(penalty.caseId)
    if (!existing || penalty.amount.stage === 'effective') penalties.set(penalty.caseId, penalty.amount)
  }
  const finesDecided = [...penalties.values()].reduce((total, amount) => total + (amount.currency === 'EUR' ? amount.minorUnits : 0), 0)
  const metrics = { finesDecided, finesCurrency: penalties.size ? 'EUR' : null }
  return { snapshot, validation, diff: computeDiff(previous, snapshot), metrics }
}

export function loadCurrentSnapshot() {
  return fs.existsSync(CURRENT_PATH) ? readJson(CURRENT_PATH) : null
}

export function writeSnapshot(snapshot, {
  currentPath = CURRENT_PATH,
  stagingPath = path.join(ROOT, 'data/staging/staged.json'),
  lastSuccessPath = LAST_SUCCESS_PATH,
  lastAttemptPath = LAST_ATTEMPT_PATH,
} = {}) {
  fs.mkdirSync(path.dirname(currentPath), { recursive: true })
  fs.mkdirSync(path.dirname(stagingPath), { recursive: true })
  fs.mkdirSync(path.dirname(lastSuccessPath), { recursive: true })
  fs.mkdirSync(path.dirname(lastAttemptPath), { recursive: true })
  const content = `${JSON.stringify(snapshot, null, 2)}\n`
  fs.writeFileSync(stagingPath, content)
  fs.writeFileSync(lastAttemptPath, content)
  fs.writeFileSync(currentPath, content)
  if (snapshot.meta.importStatus === 'success') fs.writeFileSync(lastSuccessPath, content)
  return currentPath
}

export { ROOT, CURRENT_PATH }
