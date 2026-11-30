# 覆盖差距审查

本页是首版的覆盖边界，不是“法规条款存在 = 已有执法案件”的清单。检索范围以欧盟委员会、EUR-Lex、成员国主管机关/市场监管机构、CPC Network、EDPB/DPA、Safety Gate、CURIA 与已接入的 source checkout 为主；默认起始年份为 2018，地域为 EU/EEA。汇总型来源会明确标注，不能替代逐案官方决定。

## 已拆出的 GPSR / Safety Gate 独立视图

CRA 来源当前接入 `src/data/generated/safety-gate-snapshot.json` 的 Safety Gate 产品级快照。看板把记录拆成三种统计：

- 风险通报（risk alert）：产品风险与通报，不等于罚款或 CRA 案件。
- 召回（recall）：产品召回/撤回市场措施。
- 下架/禁售（takedown/ban）：市场监管措施。

首版已放入 3 条示例产品记录，用于验证筛选和指标口径；CRA 案件数仍为 0，因为没有经核验的 CRA 产品级决定。官方入口：[Safety Gate](https://ec.europa.eu/safety-gate-alerts/screen/webReport)、[CRA Regulation (EU) 2024/2847](https://eur-lex.europa.eu/eli/reg/2024/2847/oj)、[GPSR Regulation (EU) 2023/988](https://eur-lex.europa.eu/eli/reg/2023/988/oj)。

## 已有来源与差距

| 主题 | 状态 | 检索范围/监测渠道 | 官方依据 | 首版处理 |
|---|---|---|---|---|
| DGA | 已有覆盖 | 2018–2026；欧委会政策页、DGA authority/register、formal notice/reasoned opinion | [DGA](https://eur-lex.europa.eu/eli/reg/2022/868/oj) | 作为成员国实施/登记/时间线，不计企业罚款 |
| DORA | 已有覆盖 | 2022–2026；EBA/ESA DORA oversight、关键 ICT 第三方监督 | [DORA](https://eur-lex.europa.eu/eli/reg/2022/2554/oj) | 作为监督/监管日历，未发现可核验企业罚款 |
| NIS2 | 已有覆盖 | 2022–2026；欧委会 infringement、成员国转置、ENISA/主管机关/CSIRT | [NIS2](https://eur-lex.europa.eu/eli/dir/2022/2555/oj) | 作为转置与主管机关时间线，未将转置程序算案件 |
| CPC | 已有覆盖 | 2018–2026；CPC Network、成员国 DGCCRF/AGCM/UOKiK 等决定 | [CPC enforcement](https://commission.europa.eu/live-work-travel-eu/consumer-rights-and-complaints/enforcement-consumer-protection_en) | 案件标 UCPD/CRD/价格指示等实际依据，同一协调行动只计一次 |
| AI Act | 有监管依据但暂无核实案件 | 2024–2026；AI Office、成员国实施角色、严重事件/信息请求 | [AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) | 信息请求/严重事件复核进入程序视图，不进罚款统计 |
| DMA | 来源滞后 | 2022–2026；DMA case register、欧委会新闻稿、更新快照 | [DMA case register](https://digital-markets-act-cases.ec.europa.eu/) | 7/23/2026 Google 两项决定分开计案、合计 €890m；DMA.100209 单独保留 |
| DSA | 已有覆盖 | 2022–2026；欧委会 DSA enforcement、DSC、CJEU/官方新闻 | [DSA enforcement](https://digital-strategy.ec.europa.eu/en/policies/dsa-enforcement) | X €120m 一次，后续整改为原案事件，Grok 单独程序 |
| ePrivacy | 已有覆盖 | 2018–2026；成员国 DPA/实施法、CNIL 与国家决定 | [ePrivacy Directive](https://eur-lex.europa.eu/eli/dir/2002/58/oj) | Solocal SAN-2025-001 的 GDPR/CPCE €900,000 为联合未分摊金额 |
| Data Act | 有监管依据但暂无核实案件 | 2023–2026；成员国 Data Coordinator、投诉入口、公开决定候选 | [Data Act](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R2854) | 主管机关/投诉/实施登记，不推断公开罚款 |
| CRA / GPSR | 已有覆盖（产品安全线） | 2023–2026；Safety Gate XML、产品通报、召回/下架 | [CRA](https://eur-lex.europa.eu/eli/reg/2024/2847/oj) / [GPSR](https://eur-lex.europa.eu/eli/reg/2023/988/oj) | 召回/风险/禁售独立视图；CRA 个案为 0 |
| GDPR-Fine-Summary | 已有公开参考层；官方证据层独立 | 2018–2026；公开参考快照含 3,202 条 ETid；BfDI、成员国 DPA、EDPB 与法院官方决定另行核验 | [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) / [EnforcementTracker](https://www.enforcementtracker.com/) | ETid 参考行不等于官方案件，不进入官方罚款统计；固定快照日期 2026-07-21，1&1 Telecom 改判链单独保留 |

## 额外候选

| 候选 | 状态 | 公开案例可得性/业务相关性 | 官方检索范围 |
|---|---|---|---|
| RED 网络安全 | 有监管依据但暂无核实案件 | 高相关；需分别核查无线设备网络安全 delegated rules、市场监管和成员国处罚 | [RED](https://single-market-economy.ec.europa.eu/sectors/electrical-and-electronic-engineering-industries-eei/radio-equipment-directive-red_en) |
| European Accessibility Act | 有监管依据但暂无核实案件 | 高相关；需核查成员国主管机关、投诉与公开执法 | [EAA](https://eur-lex.europa.eu/eli/dir/2019/882/oj) |
| 数字反垄断 | 确认缺口 | 高相关；与 DMA/竞争法有交叉，但法律依据和案件号必须分开 | [EU antitrust](https://competition-policy.ec.europa.eu/antitrust-and-cartels_en) |
| 电池法规 | 暂不纳入 | 中相关；产品安全/环境合规公开处罚可得性需单独评估 | [Batteries](https://environment.ec.europa.eu/topics/waste-and-recycling/batteries_en) |
| 机械法规 | 暂不纳入 | 中相关；先不与 CRA/GPSR 产品记录合并 | [Machinery](https://single-market-economy.ec.europa.eu/sectors/mechanical-engineering/machinery_en) |
| 政治广告 | 确认缺口 | 中高相关；法规罚款条款不等于已有罚款案例 | [Political advertising](https://eur-lex.europa.eu/eli/reg/2024/900/oj) |
| 在线恐怖主义内容 | 确认缺口 | 中高相关；与 DSA 内容治理相邻但需单独法律标签 | [TCO Regulation](https://eur-lex.europa.eu/eli/reg/2021/784/oj) |
| P2B | 已有覆盖 | 需要把已生效规则与废止提案分开，公开执法案例较少 | [P2B](https://eur-lex.europa.eu/eli/reg/2019/1150/oj) |
| PLD 民事赔偿 | 暂不纳入 | 民事赔偿而非行政罚款；另列法院/赔偿视图 | [PLD](https://eur-lex.europa.eu/eli/dir/2024/2853/oj) |

业务优先级：RED / EAA（规则和成员国监管机构清晰、与数字产品相关）→ 政治广告 / 在线恐怖主义内容 / 数字反垄断（业务相关性高，但需扩充官方逐案数据）→ 电池 / 机械 / PLD（相邻或民事路径，独立视图）。
