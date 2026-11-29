import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

test('coverage gap review documents GPSR, RED, EAA, candidates and separations', () => {
  const text = fs.readFileSync(new URL('../docs/coverage-gap.md', import.meta.url), 'utf8')
  for (const needle of ['GPSR', 'Safety Gate', 'RED', 'European Accessibility Act', 'P2B', 'PLD', '数字反垄断', '在线恐怖主义']) {
    assert.match(text, new RegExp(needle))
  }
})

test('README exposes local import, validate, test and build commands', () => {
  const text = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  for (const command of ['npm run import', 'npm run verify:gdpr-private', 'npm run validate', 'npm test', 'npm run build', 'npm run dev']) {
    assert.match(text, new RegExp(command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  }
  assert.match(text, /GitHub 自动化/)
  assert.match(text, /lang=en/)
  assert.match(text, /ddd550408a472d40ebca4a74508924eac71d6b5a/)
  assert.match(text, /公开构建不会 checkout、读取或发布私有 workbook/)
  assert.ok(fs.existsSync(new URL('../.github/workflows/update-dashboard.yml', import.meta.url)))
  assert.ok(fs.existsSync(new URL('../.github/workflows/pages.yml', import.meta.url)))
})

test('style and licensing note separates UI code from source-data rights', () => {
  const text = fs.readFileSync(new URL('../docs/style-and-licensing.md', import.meta.url), 'utf8')
  assert.match(text, /src\/styles\.css/)
  assert.match(text, /GDPR 私有输入/)
  assert.match(text, /没有选择项目开源许可证/)
})
