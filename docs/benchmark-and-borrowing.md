# 对标与借鉴方案

## 先把对比口径说清楚

[EnforcementTracker](https://www.enforcementtracker.com/) 是一个 GDPR 罚款参考数据库，不是欧盟委员会的官方全量执法登记册。它自己的方法说明也提醒：公开资料天然不完整，记录范围、UK GDPR、选取的 ePrivacy 案件和更新时间都会影响比较结果。

本项目因此不追求把两个数字硬凑成一个总数，而是提供同一看板里的两层：

| 层 | 当前内容 | 能回答的问题 | 不应回答的问题 |
|---|---|---|---|
| 公开参考层 | 3,202 条 ETid，快照日期 2026-07-21 | “EnforcementTracker 当时怎样记录这条罚款？”、“两个数据库为何不同？” | “欧盟官方共有多少条案件？” |
| 官方证据层 | 经过公告、决定、判决或监管文书核验的案件、事件、处罚 | “谁作出决定、案号是什么、金额是否被改判、证据在哪里？” | “把所有参考索引当作官方案件总数” |

参考层保留 ETid、DPA、国家、年份、金额原文、ET Link 和 DPA Link；官方案件层保留统一案号规则、决定链和证据。筛选条件、URL 分享和 JSON 导出使用同一套过滤状态，但统计不会跨层混加。

官方对标页面可参考：[许可](https://enforcementtracker.com/license)、[方法说明](https://cms.law/en/mco/publication/gdpr-enforcement-tracker-report/methodology-and-contacts) 和 [功能更新](https://enforcementtracker.com/whats-new)。

## 从 EnforcementTracker 借鉴什么

| 模式 | 在本项目中的落地 |
|---|---|
| ETid 作为稳定外部引用 | 参考表使用 ETid；统一案件仍使用“监管机构 + 官方案号”，无案号才用内部稳定 ID |
| 每案可回溯来源 | 参考行保留 ET Link/DPA Link；官方案件串联决定、法院判决、整改和证据 |
| 组合筛选与准确日期 | 法规、机构、国家、主体、状态、年份和全文检索进入 URL，并共同作用于卡片、列表和导出 |
| 统计与趋势分开 | 参考记录不进入官方罚款卡；官方页面分别显示案件、事件、罚款决定、整改/召回和趋势 |
| 变更审查 | 用固定来源 commit、暂存 diff、疑似删除/金额变化核验和成功快照，避免静默覆盖 |
| 公开产品体验 | 保留双语、深浅色、稳定详情链接和移动端布局；不复制对方品牌、页面代码、文案或视觉资产 |

## 从候选项目借鉴什么

| 项目 | 适合借鉴的部分 | 本项目采用方式 | 许可边界 |
|---|---|---|---|
| [MediaCrawler](https://github.com/NanmiCoder/MediaCrawler) | 多站点连接器、分页、限速、断点和原始记录保留 | 用于未来公开公告/监管站点适配器规范 | 许可证和子目录声明需要逐文件复核；不复制其爬虫代码或平台规避逻辑 |
| [思通舆情 yuqing](https://github.com/javabloger/yuqing) | 主题、报告、预警和事件分析的产品分层 | 借鉴“需关注案件”和覆盖/质量报告，不引入社媒采集 | GPL/部分代码开放范围需先确认；只借鉴产品结构 |
| [Harken](https://github.com/VladUZH/harken) | 轻量连接器注册表、本地存储、来源开关和隐私边界 | 对应 `source-manifest`、只读适配器和本地 JSON 快照 | MIT 允许较宽松借鉴；当前没有复制代码 |
| [Radar Intelligence](https://github.com/Scognamiglio1969/radar-intelligence) | 多源情报、趋势、主题和来源健康度 | 借鉴来源健康度与跨源检索的交互，保持执法证据口径 | AGPL 代码不直接嵌入本仓库 |
| [PulseLens](https://github.com/jack101154-lab/pulselens) | 风险等级、危机队列、主题聚类和 CSV 分析 | 已有 `pending/conflict/stale` 核验队列；后续可加“需关注案件”视图 | MIT；只借鉴信息架构，不把推断性情感分数混入执法事实 |
| [Narravyn AI MVP](https://github.com/SDLC-corp/Narravyn-AI-MVP) | 审批、审计、事件叙事和 Copilot 产品形态 | 借鉴证据审阅流；AI 摘要仍不作为首版上线依赖 | MIT；不复制其产品文案和实现 |
| [Huginn](https://github.com/huginn/huginn) | 可组合 Agent、条件过滤、Webhook 和通知 | 对应当前有界的定时同步、失败保留、手动重跑；告警留后续 | MIT；不需要引入完整平台 |
| [RSSHub](https://github.com/DIYgod/RSSHub) | 数据源路由和适配器的统一入口 | 借鉴“每源一个适配器、统一输出” | AGPL；不复制其路由代码，执法来源优先官方 feed/API |
| [changedetection.io](https://github.com/dgtlmoon/changedetection.io) | 页面快照、结构 diff、关键词变化和回滚思路 | 当前已落地暂存区 diff、批量消失/金额突变核验、上个成功快照 | Apache-2.0；不复制 UI，继续使用本项目自己的 React/CSS |

## 建议的后续优先级

1. **对比模式**：在 GDPR 参考表中增加“只看参考记录 / 只看官方案件 / 显示两者差异”的可分享 URL；不改变官方指标。
2. **证据审阅队列**：把金额突变、疑似删除、同案冲突、来源过期集中到一个人工处理列表。
3. **来源连接器 SDK**：统一输入指纹、commit、抓取时间、结构版本、解析结果和失败回滚，方便接入 RED/EAA 等候选来源。
4. **趋势增强**：在已有趋势上增加决定数、事件数、初始金额、当前有效金额、整改/召回五条可独立开关的序列；不把年份不精确的参考记录强行落到某一天。
5. **商业化前重新审许可**：CC BY-NC-SA 参考数据不能直接作为付费数据库的默认内容；若未来收费，换成获得授权的数据源或只保留独立官方层。

推荐的长期链路是：

`来源适配器 → 暂存差异 → 人工核验 → 可回滚快照 → 统一筛选 → 官方/参考分层展示`

这套链路吸收的是成熟项目的工程模式，不把任何一个项目的页面、品牌、代码或未经确认的许可证带进总库。
