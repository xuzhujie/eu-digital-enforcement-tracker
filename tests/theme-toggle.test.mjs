import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const icons = fs.readFileSync(new URL('../src/components/Icon.tsx', import.meta.url), 'utf8')
const i18n = fs.readFileSync(new URL('../src/lib/i18n.ts', import.meta.url), 'utf8')
const styles = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')

test('dashboard provides a persistent bilingual light-mode toggle', () => {
  assert.match(app, /THEME_STORAGE_KEY\s*=\s*['"]eu-enforcement-theme['"]/)
  assert.match(app, /localStorage\.getItem\(THEME_STORAGE_KEY\)/)
  assert.match(app, /localStorage\.setItem\(THEME_STORAGE_KEY,\s*theme\)/)
  assert.match(app, /dataset\.theme\s*=\s*theme/)
  assert.match(app, /theme\.toLight/)
  assert.match(app, /theme\.toDark/)
  assert.match(icons, /'sun'/)
  assert.match(icons, /'moon'/)
  assert.match(i18n, /'theme\.toLight'/)
  assert.match(i18n, /'theme\.toDark'/)
  assert.match(styles, /\[data-theme="light"\]/)
  assert.match(styles, /color-scheme:\s*light/)
})
