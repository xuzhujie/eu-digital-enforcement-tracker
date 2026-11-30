import type { Authority, Entity, LegalBasis, Locale, Snapshot } from '../types'

export const UI = {
  'app.brand': { zh: 'EU enforcement', en: 'EU enforcement' },
  'app.brandSub': { zh: '欧盟数字执法总库', en: 'EU digital enforcement observatory' },
  'app.title': { zh: 'EU Digital Enforcement Tracker', en: 'EU Digital Enforcement Tracker' },
  'app.subtitle': { zh: '统一执法看板', en: 'Unified enforcement board' },
  'app.evidenceFirst': { zh: '证据优先公开快照', en: 'evidence-first public snapshot' },
  'app.readOnly': { zh: '只读工作区', en: 'Read-only workspace' },
  'app.sources': { zh: '个来源', en: 'sources' },
  'app.countries': { zh: 'EU/EEA 国家', en: 'EU/EEA countries' },
  'app.dataWindow': { zh: '数据窗口', en: 'data window' },
  'app.snapshot': { zh: '快照', en: 'Snapshot' },
  'app.lastSuccessful': { zh: '最近成功更新', en: 'last successful update' },
  'app.selected': { zh: '已选择', en: 'selected' },
  'app.loading': { zh: '正在读取已核验快照', en: 'Loading verified snapshot' },
  'app.loadingSub': { zh: '读取统一来源快照…', en: 'Reading the unified source snapshot…' },
  'app.unavailable': { zh: '快照不可用', en: 'Snapshot unavailable' },
  'app.runImport': { zh: '请运行 npm run import', en: 'Run npm run import' },
  'action.share': { zh: '分享视图', en: 'Share view' },
  'action.copied': { zh: '链接已复制', en: 'Copied link' },
  'action.copyUnavailable': { zh: '无法复制', en: 'Copy unavailable' },
  'action.export': { zh: '导出 JSON', en: 'Export JSON' },
  'action.viewAll': { zh: '查看全部', en: 'View all' },
  'action.viewList': { zh: '查看列表', en: 'View list' },
  'action.back': { zh: '返回看板', en: 'Back to board' },
  'action.reset': { zh: '重置', en: 'Reset' },
  'language.switch': { zh: 'EN', en: '中文' },
  'language.translation': { zh: '中文译文', en: 'English rendering' },
  'language.original': { zh: '原文链接', en: 'Original source' },
  'theme.toLight': { zh: '浅色', en: 'Light' },
  'theme.toDark': { zh: '深色', en: 'Dark' },
  'nav.overview': { zh: '总览', en: 'Overview' },
  'nav.cases': { zh: '案件', en: 'Cases' },
  'nav.events': { zh: '事件', en: 'Events' },
  'nav.reference': { zh: 'GDPR 对照', en: 'GDPR benchmark' },
  'nav.coverage': { zh: '覆盖与质量', en: 'Coverage & quality' },
  'filter.title': { zh: '筛选', en: 'Filters' },
  'filter.allSources': { zh: '全部来源', en: 'All sources' },
  'filter.active': { zh: '项生效', en: 'active' },
  'filter.searchLabel': { zh: '搜索', en: 'Search' },
  'filter.searchPlaceholder': { zh: '公司别名、官方案号、法规条款', en: 'Company alias, official reference or legal provision' },
  'filter.regulation': { zh: '法规', en: 'Regulation' },
  'filter.authority': { zh: '机构', en: 'Authority' },
  'filter.country': { zh: '国家', en: 'Country' },
  'filter.subject': { zh: '主体', en: 'Subject' },
  'filter.status': { zh: '状态', en: 'Status' },
  'filter.year': { zh: '年份', en: 'Year' },
  'filter.yearNote': { zh: '案件及罚款按案件决定年份；活动、整改及召回按发生年份。', en: 'Cases and fines use the case decision year; activity, remedies and recalls use the year they occurred.' },
  'filter.all': { zh: '全部', en: 'All' },
  'filter.allRegulations': { zh: '全部法规', en: 'All regulations' },
  'filter.allAuthorities': { zh: '全部机构', en: 'All authorities' },
  'filter.allCountries': { zh: '全部国家', en: 'All countries' },
  'filter.allSubjects': { zh: '全部主体', en: 'All subjects' },
  'filter.allStatuses': { zh: '全部状态', en: 'All statuses' },
  'filter.allYears': { zh: '全部年份', en: 'All years' },
  'metric.cases': { zh: '案件', en: 'Cases' },
  'metric.events': { zh: '程序事件', en: 'Procedural events' },
  'metric.fines': { zh: '已作出罚款', en: 'Fines decided' },
  'metric.remedies': { zh: '整改与召回', en: 'Remedies & recalls' },
  'metric.caseHelper': { zh: '机构 + 官方案号', en: 'authority + official reference' },
  'metric.eventHelper': { zh: '决定 / 程序 / 后续动作', en: 'decisions / procedures / follow-up' },
  'metric.fineHelper': { zh: '已知有效金额', en: 'effective amount where known' },
  'metric.noKnownFine': { zh: '当前筛选暂无可核验金额', en: 'no verified fine amount in this filter' },
  'metric.remedyHelper': { zh: '整改 + GPSR / Safety Gate', en: 'remedies + GPSR / Safety Gate' },
  'section.overview': { zh: '执法总览 / 当前筛选', en: 'Enforcement overview / filtered view' },
  'section.recent': { zh: '近期执法进展', en: 'Recent enforcement' },
  'section.trend': { zh: '执法趋势 / 事件构成', en: 'Enforcement trend / event mix' },
  'section.procedural': { zh: '程序时间线 / 近期进展', en: 'Procedural timeline / recent progress' },
  'section.dataQuality': { zh: '数据质量 / 来源覆盖', en: 'Data quality / source coverage' },
  'section.coverage': { zh: '来源覆盖健康度', en: 'Source coverage health' },
  'section.attention': { zh: '需要关注', en: 'Needs attention' },
  'section.reviewQueue': { zh: '核验队列', en: 'review queue' },
  'section.qualityLedger': { zh: '数据质量台账', en: 'Data quality ledger' },
  'section.coverageGap': { zh: '覆盖差距审查', en: 'Coverage gap review' },
  'section.sourceHealth': { zh: '数据入口健康度', en: 'Data-feed health' },
  'section.officialLinks': { zh: '官方链接 / 检索范围', en: 'official links / search range' },
  'table.visible': { zh: '项可见', en: 'visible' },
  'table.identity': { zh: '身份：机构 + 官方案号', en: 'identity: authority + official reference' },
  'table.decisionDate': { zh: '决定日', en: 'Decision date' },
  'table.regulation': { zh: '法规', en: 'Regulation' },
  'table.authority': { zh: '机构', en: 'Authority' },
  'table.country': { zh: '国家', en: 'Country' },
  'table.subject': { zh: '主体', en: 'Subject' },
  'table.legalBasis': { zh: '法律依据', en: 'Legal basis' },
  'table.amount': { zh: '金额', en: 'Amount' },
  'table.status': { zh: '状态', en: 'Status' },
  'table.jointUnallocated': { zh: '联合未分摊', en: 'Joint · unallocated' },
  'table.currentEffective': { zh: '当前有效', en: 'Current effective' },
  'reference.title': { zh: 'GDPR 参考记录 / EnforcementTracker 对照', en: 'GDPR reference records / EnforcementTracker benchmark' },
  'reference.visible': { zh: '条参考记录可见', en: 'reference records visible' },
  'reference.description': { zh: '这是公开的第三方参考索引，不等同于官方证据案件；官方案件、程序事件和罚款统计保持单独计算。', en: 'This is a public third-party reference index, not the official evidence layer; official cases, events and fine metrics remain separate.' },
  'reference.sourceNote': { zh: '逐行字段保留来源原文；译文不替代官方原文。', en: 'Row fields preserve source text; translations never replace the original source.' },
  'reference.license': { zh: '许可证：CC BY-NC-SA 4.0', en: 'License: CC BY-NC-SA 4.0' },
  'reference.attribution': { zh: '署名：enforcementtracker.com, provided by CMS', en: 'Attribution: enforcementtracker.com, provided by CMS' },
  'reference.snapshot': { zh: '来源快照 2026-07-21', en: 'Source snapshot 2026-07-21' },
  'reference.officialSeparate': { zh: '官方核验层单独显示', en: 'Officially verified layer shown separately' },
  'reference.etid': { zh: 'ETid', en: 'ETid' },
  'reference.date': { zh: '日期', en: 'Date' },
  'reference.dpa': { zh: '监管机构', en: 'Authority' },
  'reference.entity': { zh: '主体', en: 'Entity' },
  'reference.sector': { zh: '行业', en: 'Sector' },
  'reference.articles': { zh: '条款', en: 'Articles' },
  'reference.fine': { zh: '罚款（来源）', en: 'Fine (source)' },
  'reference.source': { zh: '来源', en: 'Source' },
  'reference.previous': { zh: '上一页', en: 'Previous' },
  'reference.next': { zh: '下一页', en: 'Next' },
  'reference.page': { zh: '第 {page} / {pages} 页', en: 'Page {page} / {pages}' },
  'reference.yearOnly': { zh: '仅年份', en: 'year only' },
  'reference.noRows': { zh: '当前筛选没有参考记录。', en: 'No reference records match the current filters.' },
  'drawer.caseDetail': { zh: '案件详情', en: 'Case detail' },
  'drawer.close': { zh: '关闭案件', en: 'Close case' },
  'drawer.officialReference': { zh: '官方案号', en: 'Official reference' },
  'drawer.authority': { zh: '监管机构', en: 'Authority' },
  'drawer.decisionDate': { zh: '决定日', en: 'Decision date' },
  'drawer.verified': { zh: '核验日', en: 'Verified' },
  'drawer.currentAmount': { zh: '当前有效金额', en: 'Current effective amount' },
  'drawer.courtAppeal': { zh: '法院 / 申诉阶段', en: 'Court / appeal stage' },
  'drawer.jointAmount': { zh: '联合金额 · 未按法规分摊', en: 'Joint amount · not allocated by regime' },
  'drawer.initialAmount': { zh: '初始决定金额', en: 'Initial decision amount' },
  'drawer.summary': { zh: '摘要', en: 'Summary' },
  'drawer.legalBasis': { zh: '法律依据', en: 'Legal basis' },
  'drawer.timeline': { zh: '时间线', en: 'Timeline' },
  'drawer.officialEvidence': { zh: '官方证据', en: 'Official evidence' },
  'drawer.raw': { zh: '原始路径', en: 'raw path' },
  'drawer.source': { zh: '来源', en: 'source' },
  'empty.noCases': { zh: '没有匹配案件。尝试清除筛选或搜索另一个案号。', en: 'No matching cases. Clear a filter or search another reference.' },
  'empty.noActivity': { zh: '当前筛选没有程序事件。', en: 'No activity matches the current filters.' },
  'trend.filteredEvents': { zh: '筛选后的程序事件', en: 'Filtered procedural events' },
  'trend.total': { zh: '总计', en: 'total' },
  'trend.procedures': { zh: '调查 / 程序', en: 'Investigations / procedures' },
  'trend.decisions': { zh: '决定 / 申诉', en: 'Decisions / appeals' },
  'trend.followUps': { zh: '整改 / 召回', en: 'Remedies / recalls' },
  'trend.other': { zh: '登记 / 复核', en: 'Registers / reviews' },
  'trend.peak': { zh: '峰值年份', en: 'Peak year' },
  'trend.latest': { zh: '最新事件', en: 'Latest event' },
  'trend.events': { zh: '事件', en: 'events' },
  'trend.none': { zh: '当前筛选没有程序事件', en: 'No procedural events in the current filter' },
  'coverage.connected': { zh: '已接入', en: 'Connected' },
  'coverage.stale': { zh: '来源滞后', en: 'Stale' },
  'coverage.limited': { zh: '覆盖有限', en: 'Limited' },
  'coverage.blocked': { zh: '未接入', en: 'Blocked' },
  'coverage.sources': { zh: '来源', en: 'sources' },
  'coverage.regulations': { zh: '法规', en: 'Regulations' },
  'coverage.countries': { zh: '国家', en: 'Countries' },
  'coverage.startYear': { zh: '起始年份', en: 'Start year' },
  'coverage.openConflicts': { zh: '开放冲突', en: 'Open conflicts' },
  'coverage.definition': { zh: '衡量 11 个数据入口的可用性、时效与核验状态；不等于欧盟执法案件覆盖率。', en: 'Measures availability, freshness and verification status of 11 data feeds; it is not the share of all EU enforcement cases.' },
  'coverage.connectedDetail': { zh: '快照可读且已通过校验', en: 'Snapshot readable and validated' },
  'coverage.staleDetail': { zh: '同步失败，保留上次成功快照', en: 'Sync failed; last good snapshot retained' },
  'coverage.limitedDetail': { zh: '有监管入口，但案件公开覆盖有限', en: 'Regulatory entry exists; public case coverage is limited' },
  'coverage.blockedDetail': { zh: '当前不可公开构建或尚未接入', en: 'Not available to the public build or not connected' },
  'coverage.publicRedacts': { zh: '公开视图隐藏内部备注', en: 'public view redacts internal notes' },
  'quality.curated': { zh: '已载入统一 MVP 的精选记录', en: 'curated records loaded into the unified MVP' },
  'quality.available': { zh: '来源可用记录', en: 'Source rows available' },
  'quality.loaded': { zh: '已载入 / 已复核', en: 'Loaded / reviewed' },
  'quality.limitedStale': { zh: '有限 / 滞后', en: 'Limited / stale' },
  'quality.connectedNote': { zh: '已接入：来源快照可用且已校验。', en: 'Connected: source snapshot available and validated.' },
  'quality.staleNote': { zh: '来源滞后：上次已校验快照仍可读。', en: 'Stale: previous validated snapshot remains readable.' },
  'quality.limitedNote': { zh: '覆盖有限：有监管依据，但未核实公开案件。', en: 'Limited: regulatory basis exists, public case not verified.' },
  'quality.conflictNote': { zh: '冲突回到来源证据，不静默覆盖。', en: 'Conflicts return to source evidence; no silent overwrite.' },
  'gap.officialSource': { zh: '官方来源', en: 'Official source' },
  'status.connected': { zh: '已接入', en: 'Connected' },
  'status.stale': { zh: '来源滞后', en: 'Source stale' },
  'status.limited': { zh: '覆盖有限', en: 'Limited coverage' },
  'status.blocked': { zh: '未接入', en: 'Not connected' },
  'status.final': { zh: '已作出决定', en: 'Decision issued' },
  'status.appeal': { zh: '申诉中', en: 'Appeal' },
  'status.adjusted': { zh: '已调整', en: 'Adjusted' },
  'status.under_review': { zh: '程序进行中', en: 'Under review' },
  'status.remedy': { zh: '整改跟进', en: 'Remedy follow-up' },
  'status.closed': { zh: '已结案', en: 'Closed' },
  'status.reasoned_opinion': { zh: '理由意见', en: 'Reasoned opinion' },
  'status.implementation': { zh: '实施路径', en: 'Implementation' },
  'status.monitoring': { zh: '监管观察', en: 'Monitoring' },
  'status.not_public_case': { zh: '未发现公开案件', en: 'No public case found' },
  'measure.risk_alert': { zh: '风险通报', en: 'Risk alert' },
  'measure.recall': { zh: '召回', en: 'Recall' },
  'measure.takedown': { zh: '下架 / 禁售', en: 'Takedown / ban' },
} as const

export function t(locale: Locale, key: keyof typeof UI | string, vars: Record<string, string | number> = {}) {
  const value = UI[key as keyof typeof UI]?.[locale] ?? UI[key as keyof typeof UI]?.en ?? key
  return Object.entries(vars).reduce((result, [name, replacement]) => result.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement)), String(value))
}

export function recordText(snapshot: Snapshot, locale: Locale, collection: string, id: string | undefined, field: string, fallback = '') {
  if (!id) return fallback
  const localized = snapshot.translations?.records?.[collection]?.[id]?.[field]
  return localized?.[locale] ?? localized?.en ?? fallback
}

export function authorityName(snapshot: Snapshot, locale: Locale, authority: Authority | undefined) {
  if (!authority) return '—'
  return recordText(snapshot, locale, 'authorities', authority.id, 'name', authority.name)
}

export function authorityRole(snapshot: Snapshot, locale: Locale, authority: Authority | undefined) {
  if (!authority) return ''
  return recordText(snapshot, locale, 'authorities', authority.id, 'role', authority.role)
}

export function entityName(snapshot: Snapshot, locale: Locale, entity: Entity | undefined, preferBrand = true) {
  if (!entity) return '—'
  const brand = recordText(snapshot, locale, 'entities', entity.id, 'brand', entity.brand ?? '')
  const legalName = recordText(snapshot, locale, 'entities', entity.id, 'legalName', entity.legalName)
  return preferBrand ? brand || legalName : legalName || brand
}

export function legalBasisText(snapshot: Snapshot, locale: Locale, basis: LegalBasis | undefined, field: 'label' | 'family' | 'provision' | 'jurisdiction') {
  if (!basis) return '—'
  return recordText(snapshot, locale, 'legalBases', basis.id, field, basis[field])
}

export function sourceText(snapshot: Snapshot, locale: Locale, sourceId: string, field: 'name' | 'scope' | 'coverageClass' | 'note', fallback: string) {
  return recordText(snapshot, locale, 'sources', sourceId, field, fallback)
}

export function countryName(locale: Locale, country: string) {
  const labels: Record<string, { zh: string; en: string }> = {
    EU: { zh: '欧盟', en: 'EU' },
    France: { zh: '法国', en: 'France' },
    Germany: { zh: '德国', en: 'Germany' },
    Netherlands: { zh: '荷兰', en: 'Netherlands' },
    Italy: { zh: '意大利', en: 'Italy' },
  }
  return labels[country]?.[locale] ?? country
}

export function coverageStatusKey(status: string) {
  if (status === '已有覆盖') return 'status.connected'
  if (status === '来源滞后') return 'status.stale'
  if (status === '暂不纳入') return 'status.limited'
  return 'status.limited'
}
