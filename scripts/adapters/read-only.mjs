import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

function entryList(dataEntry) {
  return String(dataEntry ?? '').split(';').map((entry) => entry.trim()).filter(Boolean)
}

function fileDigest(filePath) {
  const content = fs.readFileSync(filePath)
  return { bytes: content.byteLength, sha256: crypto.createHash('sha256').update(content).digest('hex') }
}

export function resolveCheckout(source, root) {
  const configuredRoot = process.env.SOURCE_ROOT
  return configuredRoot
    ? path.resolve(root, configuredRoot, source.id)
    : source.localCheckout ? path.resolve(root, source.localCheckout) : null
}

/**
 * Read-only adapter contract for a source checkout. It never imports executable
 * source code and never writes into the checkout; it only fingerprints the
 * manifest's declared JSON/CSV/TS entry files for the staging review.
 */
export function inspectSource(source, root) {
  if (source.publicBuild === false || source.publicDataPolicy === 'private_excluded') {
    return {
      sourceId: source.id,
      adapter: 'private-input-excluded-from-public-build',
      checkout: source.localCheckout,
      ok: false,
      excluded: true,
      entries: [],
      contentHash: null,
      reason: 'private input is intentionally excluded from the public build',
    }
  }
  if (source.publicDataPolicy === 'public_reference') {
    const relativePath = source.publicDataEntry
    const absolutePath = relativePath ? path.resolve(root, relativePath) : null
    try {
      if (!absolutePath || !fs.statSync(absolutePath).isFile()) throw new Error('public reference file not found')
      const digest = fileDigest(absolutePath)
      return {
        sourceId: source.id,
        adapter: 'checked-in-public-reference',
        checkout: null,
        ok: true,
        excluded: false,
        entries: [{ path: relativePath, exists: true, ...digest }],
        contentHash: digest.sha256,
      }
    } catch (error) {
      return {
        sourceId: source.id,
        adapter: 'checked-in-public-reference',
        checkout: null,
        ok: false,
        excluded: false,
        entries: [{ path: relativePath ?? '', exists: false, reason: error instanceof Error ? error.message : 'unreadable' }],
        contentHash: null,
      }
    }
  }
  const checkoutPath = resolveCheckout(source, root)
  const entries = entryList(source.dataEntry).map((relativePath) => {
    const absolutePath = checkoutPath ? path.resolve(checkoutPath, relativePath) : null
    try {
      if (!absolutePath || !fs.statSync(absolutePath).isFile()) throw new Error('not a file')
      return { path: relativePath, exists: true, ...fileDigest(absolutePath) }
    } catch (error) {
      return { path: relativePath, exists: false, reason: error instanceof Error ? error.message : 'unreadable' }
    }
  })
  const readableEntries = entries.filter((entry) => entry.exists)
  const contentHash = readableEntries.length
    ? crypto.createHash('sha256').update(readableEntries.map((entry) => `${entry.path}:${entry.sha256}`).join('|')).digest('hex')
    : null
  return {
    sourceId: source.id,
    adapter: 'read-only-entry-fingerprint',
    checkout: source.localCheckout,
    ok: entries.length > 0 && entries.every((entry) => entry.exists),
    entries,
    contentHash,
  }
}

export function inspectSources(sources, root) {
  return sources.map((source) => inspectSource(source, root))
}
