import { useEffect, useState } from 'react'
import type { GdprReferenceRecord, Locale, Snapshot } from '../types'
import { Icon } from './Icon'
import { t } from '../lib/i18n'

const PAGE_SIZE = 40

export function GdprReferencePanel({ records, snapshot, locale, compact = false }: { records: GdprReferenceRecord[]; snapshot: Snapshot; locale: Locale; compact?: boolean }) {
  const [page, setPage] = useState(0)
  const pageCount = Math.max(1, Math.ceil(records.length / PAGE_SIZE))
  useEffect(() => setPage(0), [records.length, compact])
  const currentPage = Math.min(page, pageCount - 1)
  const rows = records.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
  const meta = snapshot.referenceMeta

  return <section className={`panel gdpr-reference-panel ${compact ? 'reference-compact' : ''}`}>
    <div className="panel-heading"><div><span className="orange-bar" /><h2>{t(locale, 'reference.title')}</h2><span className="table-count">{records.length.toLocaleString()} {t(locale, 'reference.visible')}</span></div><span className="panel-note">{t(locale, 'reference.snapshot')}</span></div>
    <div className="reference-notice">
      <div><strong>{t(locale, 'reference.description')}</strong><span>{t(locale, 'reference.sourceNote')}</span></div>
      <div className="reference-links"><a href={meta.sourceUrl} target="_blank" rel="noreferrer">{t(locale, 'reference.source')}</a><span>{t(locale, 'reference.license')}</span><span>{t(locale, 'reference.attribution')}</span><span>{t(locale, 'reference.officialSeparate')}</span></div>
    </div>
    <div className="reference-summary"><div><span>{t(locale, 'reference.visible')}</span><strong>{records.length.toLocaleString()}</strong></div><div><span>{t(locale, 'reference.snapshot')}</span><strong>{meta.sourceSnapshotDate}</strong></div><div><span>{t(locale, 'reference.license')}</span><strong>CC BY-NC-SA</strong></div></div>
    <div className="table-scroll reference-table-scroll"><table><thead><tr><th>{t(locale, 'reference.etid')}</th><th>{t(locale, 'reference.date')}</th><th>{t(locale, 'reference.dpa')}</th><th>{t(locale, 'reference.entity')}</th><th>{t(locale, 'reference.sector')}</th><th>{t(locale, 'reference.articles')}</th><th>{t(locale, 'reference.fine')}</th><th /></tr></thead><tbody>{rows.map((record) => <tr key={record.etid}>
      <td><a className="mono reference-etid" href={record.etLink} target="_blank" rel="noreferrer">{record.etid}</a></td>
      <td><span className="mono">{record.decisionDate ?? '—'}{record.datePrecision === 'year' && <small className="reference-precision">{t(locale, 'reference.yearOnly')}</small>}</span></td>
      <td>{record.authority}</td>
      <td><strong>{record.entity || '—'}</strong></td>
      <td>{record.sector || '—'}</td>
      <td><span className="basis-text">{record.violatedArticles || '—'}</span></td>
      <td>{record.fineDisplay ?? '—'}</td>
      <td>{record.dpaLink && <a className="row-arrow reference-source-link" href={record.dpaLink} target="_blank" rel="noreferrer" aria-label={`${record.etid} ${t(locale, 'reference.source')}`}><Icon name="external" size={14} /></a>}</td>
    </tr>)}</tbody></table>{!rows.length && <div className="empty-state"><Icon name="search" size={20} />{t(locale, 'reference.noRows')}</div>}</div>
    <div className="reference-pagination"><button className="ghost-button" disabled={currentPage === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>{t(locale, 'reference.previous')}</button><span>{t(locale, 'reference.page', { page: currentPage + 1, pages: pageCount })}</span><button className="ghost-button" disabled={currentPage >= pageCount - 1} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))}>{t(locale, 'reference.next')}</button></div>
  </section>
}
