export function referenceText(record) {
  return [
    record.etid,
    record.country,
    record.authority,
    record.entity,
    record.sector,
    record.violatedArticles,
    record.violationType,
    record.description,
  ].filter(Boolean).join(' ').toLowerCase()
}

export function filterReferenceRecords(snapshot, filters) {
  const normalized = {
    source: 'all',
    regulation: 'all',
    authority: 'all',
    country: 'all',
    subject: 'all',
    status: 'all',
    year: 'all',
    query: '',
    ...filters,
  }
  if (normalized.source !== 'all' && normalized.source !== 'gdpr-fine-summary') return []
  if (normalized.regulation !== 'all' && normalized.regulation !== 'GDPR') return []
  return (snapshot.referenceRecords ?? []).filter((record) => {
    if (normalized.authority !== 'all' && record.authorityId !== normalized.authority) return false
    if (normalized.country !== 'all' && record.countryCode !== normalized.country) return false
    if (normalized.status !== 'all') return false
    if (normalized.year !== 'all' && !record.decisionDate?.startsWith(normalized.year)) return false
    if (normalized.subject !== 'all') {
      const entity = snapshot.entities.find((candidate) => candidate.id === normalized.subject)
      const subjectText = [entity?.legalName, entity?.brand, ...(entity?.aliases ?? [])].filter(Boolean).join(' ').toLowerCase()
      if (!subjectText || !record.entity.toLowerCase().includes(subjectText)) return false
    }
    if (normalized.query && !referenceText(record).includes(normalized.query.toLowerCase())) return false
    return true
  })
}
