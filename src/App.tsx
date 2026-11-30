import { useEffect, useState } from 'react'
import type { FilterState, Locale, Snapshot } from './types'
import { buildMetrics, exportFiltered, filterReferenceRecords, filterSnapshot, parseQuery, serializeQuery } from './lib/analytics'
import { ActivityList } from './components/ActivityList'
import { CaseDrawer } from './components/CaseDrawer'
import { CaseTable } from './components/CaseTable'
import { CoveragePanel } from './components/CoveragePanel'
import { FilterBar } from './components/FilterBar'
import { GdprReferencePanel } from './components/GdprReferencePanel'
import { Icon } from './components/Icon'
import { MetricCards } from './components/MetricCard'
import { Sidebar } from './components/Sidebar'
import { TrendPanel } from './components/TrendPanel'
import { recordText, sourceText, t } from './lib/i18n'

type LoadState = { status: 'loading' } | { status: 'ready'; snapshot: Snapshot } | { status: 'error'; message: string }
type Theme = 'dark' | 'light'

const THEME_STORAGE_KEY = 'eu-enforcement-theme'

function getInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // Storage can be unavailable in privacy-restricted browsing contexts.
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export default function App() {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' })
  const [filters, setFilters] = useState<FilterState>(() => parseQuery(window.location.search))
  const [shareStatus, setShareStatus] = useState('action.share')
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const locale: Locale = filters.language ?? 'zh'

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/current-snapshot.json`)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error(`Snapshot returned ${response.status}`)))
      .then((snapshot: Snapshot) => setLoadState({ status: 'ready', snapshot }))
      .catch((error: Error) => setLoadState({ status: 'error', message: error.message }))
  }, [])

  useEffect(() => {
    window.history.replaceState({}, '', `${window.location.pathname}${serializeQuery(filters)}`)
  }, [filters])

  useEffect(() => {
    document.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN'
  }, [locale])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Keep the in-memory toggle working when persistence is unavailable.
    }
  }, [theme])

  if (loadState.status === 'loading') return <div className="loading-shell"><div className="loading-mark"><Icon name="layers" size={28} /></div><strong>{t(locale, 'app.loading')}</strong><span>{t(locale, 'app.loadingSub')}</span></div>
  if (loadState.status === 'error') return <div className="loading-shell error-shell"><div className="loading-mark"><Icon name="warning" size={28} /></div><strong>{t(locale, 'app.unavailable')}</strong><span>{loadState.message}</span><code>{t(locale, 'app.runImport')}</code></div>

  const snapshot = loadState.snapshot
  const filtered = filterSnapshot(snapshot, filters)
  const filteredReferences = filterReferenceRecords(snapshot, filters)
  const metrics = buildMetrics(filtered, snapshot)
  const selectedCase = snapshot.cases.find((item) => item.id === filters.caseId) ?? null
  const updateFilters = (patch: Partial<FilterState>) => setFilters((current) => ({ ...current, ...patch }))
  const resetFilters = () => setFilters({ ...parseQuery(''), language: locale, view: filters.view, caseId: '' })
  const openCase = (caseId: string) => caseId && setFilters((current) => ({ ...current, caseId, view: 'cases' }))
  const closeCase = () => setFilters((current) => ({ ...current, caseId: '' }))
  const exportData = () => {
    const blob = new Blob([exportFiltered(snapshot, filters)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `eu-enforcement-${snapshot.meta.dataAsOf}-${filters.view}.json`
    link.click()
    URL.revokeObjectURL(url)
  }
  const share = async () => {
    const shareUrl = window.location.href
    try {
      await navigator.clipboard?.writeText(shareUrl)
      setShareStatus('action.copied')
      window.setTimeout(() => setShareStatus('action.share'), 1800)
    } catch {
      setShareStatus('action.copyUnavailable')
    }
  }
  const selectMetric = (key: string) => {
    const view = key === 'cases' || key === 'finesDecided' ? 'cases' : key === 'events' ? 'events' : 'all'
    updateFilters({ view })
  }
  const lastSuccessful = [...snapshot.sources].sort((a, b) => (b.lastSuccessfulAt ?? '').localeCompare(a.lastSuccessfulAt ?? ''))[0]?.lastSuccessfulAt
  const activeSource = filters.source === 'all' ? '' : filters.source
  const activeSourceRecord = snapshot.sources.find((source) => source.id === activeSource)
  const activeSourceLabel = activeSourceRecord ? sourceText(snapshot, locale, activeSourceRecord.id, 'name', activeSourceRecord.shortName) : ''

  return <div className="app-shell">
    <Sidebar sources={snapshot.sources} snapshot={snapshot} locale={locale} activeSource={activeSource} onSourceClick={(source) => updateFilters({ source: source.id, view: source.id === 'gdpr-fine-summary' ? 'reference' : 'all', caseId: '' })} onCoverage={() => updateFilters({ view: 'coverage', caseId: '' })} />
    <main className="main-shell">
      <header className="top-header">
        <div className="title-block"><div className="title-line"><span className="title-accent" /><div><h1>{t(locale, 'app.title')}</h1><p>{t(locale, 'app.subtitle')} <span>· {t(locale, 'app.evidenceFirst')}</span></p></div></div><div className="header-meta"><span><i className="live-dot" />{t(locale, 'app.readOnly')}</span><span>{snapshot.sources.length} {t(locale, 'app.sources')}</span><span>{snapshot.meta.coverageCountries} {t(locale, 'app.countries')}</span><span>{t(locale, 'app.dataWindow')} {snapshot.meta.coverageStartYear}—{snapshot.meta.dataAsOf.slice(0, 4)}</span></div></div>
        <div className="header-actions"><button className="ghost-button language-button" onClick={() => updateFilters({ language: locale === 'zh' ? 'en' : 'zh' })}>{t(locale, 'language.switch')}</button><button className="ghost-button theme-button" aria-pressed={theme === 'light'} aria-label={t(locale, theme === 'dark' ? 'theme.toLight' : 'theme.toDark')} onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={15} />{t(locale, theme === 'dark' ? 'theme.toLight' : 'theme.toDark')}</button><button className="ghost-button" onClick={share}><Icon name="share" size={15} />{t(locale, shareStatus)}</button><button className="primary-button" onClick={exportData}><Icon name="download" size={15} />{t(locale, 'action.export')}</button></div>
      </header>
      <nav className="view-tabs" aria-label={t(locale, 'nav.overview')}>{[['all', 'nav.overview'], ['cases', 'nav.cases'], ['events', 'nav.events'], ['reference', 'nav.reference'], ['coverage', 'nav.coverage']].map(([value, label]) => <button key={value} className={filters.view === value ? 'tab-active' : ''} onClick={() => updateFilters({ view: value as FilterState['view'], caseId: '' })}>{t(locale, label)}{value === 'coverage' && <span className="tab-alert">{snapshot.conflicts.filter((item) => item.status === 'open').length}</span>}{value === 'reference' && <span className="tab-alert">{snapshot.referenceMeta.recordCount.toLocaleString()}</span>}</button>)}</nav>
      <FilterBar snapshot={snapshot} filters={filters} onChange={updateFilters} onClear={resetFilters} />
      <div className="workspace-intro"><div><span className="eyebrow">{filters.view === 'coverage' ? t(locale, 'section.dataQuality') : filters.view === 'events' ? t(locale, 'section.procedural') : t(locale, 'section.overview')}</span><strong>{activeSource ? `${activeSourceLabel} ${t(locale, 'app.selected')}` : t(locale, 'section.recent')}</strong></div><span>{locale === 'zh' ? '统计日期' : 'Data as of'} <b>{snapshot.meta.dataAsOf}</b> · {t(locale, 'app.lastSuccessful')} <b>{lastSuccessful ?? '—'}</b></span></div>

      {filters.view === 'coverage' ? <div className="coverage-workspace"><CoveragePanel snapshot={snapshot} locale={locale} expanded onToggle={() => updateFilters({ view: 'all' })} /><QualitySummary snapshot={snapshot} locale={locale} /></div> : filters.view === 'reference' ? <GdprReferencePanel records={filteredReferences} snapshot={snapshot} locale={locale} /> : <>
        <MetricCards metrics={metrics} locale={locale} onSelect={selectMetric} />
        <div className="content-grid"><div className="main-column"><div className="top-panels"><ActivityList events={filtered.events} snapshot={snapshot} locale={locale} onCase={openCase} /><TrendPanel events={filtered.events} snapshot={snapshot} locale={locale} /></div><CaseTable cases={filtered.cases} snapshot={snapshot} locale={locale} onCase={openCase} />{filters.regulation === 'GDPR' && <GdprReferencePanel records={filteredReferences} snapshot={snapshot} locale={locale} compact />}</div><aside className="right-column"><CoveragePanel snapshot={snapshot} locale={locale} onToggle={() => updateFilters({ view: 'coverage' })} /><AttentionPanel snapshot={snapshot} locale={locale} /></aside></div>
      </>}
    </main>
    <CaseDrawer item={selectedCase} snapshot={snapshot} locale={locale} onClose={closeCase} />
  </div>
}

function AttentionPanel({ snapshot, locale }: { snapshot: Snapshot; locale: Locale }) {
  const conflicts = snapshot.conflicts.filter((item) => item.status === 'open')
  const stale = snapshot.sources.filter((source) => source.status === 'stale')
  return <section className="panel attention-panel"><div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'section.attention')}</h2></div><span className="panel-note">{t(locale, 'section.reviewQueue')}</span></div>{conflicts.map((conflict) => <div className="attention-row" key={conflict.id}><span className="attention-icon"><Icon name="warning" size={15} /></span><div><strong>{recordText(snapshot, locale, 'conflicts', conflict.id, 'summary', conflict.summary)}</strong><small>{recordText(snapshot, locale, 'conflicts', conflict.id, 'resolution', conflict.resolution)}</small></div></div>)}{stale.map((source) => <div className="attention-row" key={source.id}><span className="attention-icon stale-icon"><Icon name="clock" size={15} /></span><div><strong>{sourceText(snapshot, locale, source.id, 'name', source.name)} {locale === 'zh' ? '来源滞后' : 'is stale'}</strong><small>{t(locale, 'app.lastSuccessful')} {source.lastSuccessfulAt ?? 'unknown'} · {locale === 'zh' ? '上次快照仍可读' : 'last snapshot remains readable'}</small></div></div>)}{!conflicts.length && !stale.length && <div className="attention-clear"><Icon name="check" size={16} />{locale === 'zh' ? '没有开放核验项' : 'No open review items'}</div>}</section>
}

function QualitySummary({ snapshot, locale }: { snapshot: Snapshot; locale: Locale }) {
  const loaded = snapshot.sources.reduce((sum, source) => sum + source.loadedRecordCount, 0)
  const available = snapshot.sources.reduce((sum, source) => sum + source.recordCount, 0)
  return <section className="panel quality-summary"><div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'section.qualityLedger')}</h2></div><span className="panel-note">{t(locale, 'coverage.publicRedacts')}</span></div><div className="quality-hero"><strong>{loaded}</strong><span>{t(locale, 'quality.curated')}</span></div><div className="quality-grid"><div><span>{t(locale, 'quality.available')}</span><strong>{available.toLocaleString()}</strong></div><div><span>{t(locale, 'quality.loaded')}</span><strong>{loaded}</strong></div><div><span>{t(locale, 'coverage.openConflicts')}</span><strong>{snapshot.conflicts.filter((item) => item.status === 'open').length}</strong></div><div><span>{t(locale, 'quality.limitedStale')}</span><strong>{snapshot.sources.filter((source) => ['limited', 'stale'].includes(source.status)).length}</strong></div></div><div className="quality-notes"><div><span className="tiny-dot dot-connected" />{t(locale, 'quality.connectedNote')}</div><div><span className="tiny-dot dot-stale" />{t(locale, 'quality.staleNote')}</div><div><span className="tiny-dot dot-limited" />{t(locale, 'quality.limitedNote')}</div><div><span className="tiny-dot dot-warning" />{t(locale, 'quality.conflictNote')}</div></div></section>
}
