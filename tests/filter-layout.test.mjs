import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const filterBar = fs.readFileSync(new URL('../src/components/FilterBar.tsx', import.meta.url), 'utf8')
const i18n = fs.readFileSync(new URL('../src/lib/i18n.ts', import.meta.url), 'utf8')
const styles = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')

test('search control shares the same labeled field slot as the select controls', () => {
  assert.match(filterBar, /search-field-wrap/)
  assert.match(filterBar, /filter\.searchLabel/)
  assert.match(filterBar, /aria-label=\{t\(locale, 'filter\.searchLabel'\)\}/)
  assert.match(i18n, /'filter\.searchLabel':\s*\{\s*zh:/)
  assert.match(i18n, /'filter\.searchLabel':\s*\{[^}]*en:/)
  assert.match(styles, /\.search-field-wrap\s*>\s*\.filter-field-label/)
  assert.match(styles, /\.select-field\s*>\s*span[^}]*height:\s*9px/)
})
