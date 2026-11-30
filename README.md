# EU Digital Enforcement Tracker｜欧盟数字监管执法总库

统一执法看板 MVP。它把 11 个来源映射到一套只读、可回滚、可追溯的 JSON 快照：案件、程序事件、决定、处罚、监管机构、主体、法律依据、整改、召回和证据分别保存；法规是筛选维度，不是 11 套独立页面。

## 本地启动

```bash
npm install
npm run import
npm run validate
npm test
npm run build
npm run dev
```

打开 <http://127.0.0.1:5173>。默认本地 checkout 位置是总库目录的同级目录；导入以已核验的 seed 为底，再合并通过官方证据复核的 DSA 上游记录，不会修改旧库、部署或远程仓库。

## GitHub 自动化

仓库内置三条 Actions 工作流：

- `.github/workflows/ci.yml`：PR 或手动触发，校验 PR 提交中的快照，运行回归测试和生产构建；不在缺少来源 checkout 时重建快照。
- `.github/workflows/update-dashboard.yml`：每周定时或手动读取 10 个公开来源仓库，安装锁定的解析依赖后导入、比较入口指纹和语义差异；无变化时跳过测试、构建和 PR，变化时才创建 `automation/enforcement-snapshot` Pull Request。GDPR 的公开参考层从已提交的 `data/gdpr-reference.json` 构建；私有 workbook 永不进入公开 Actions。
- `.github/workflows/pages.yml`：主分支合并后构建并部署 GitHub Pages；预期地址为 `https://xuzhujie.github.io/eu-digital-enforcement-tracker/`。

公开 CI 只在 Pull Request 或人工触发时运行，避免与 Pages 的主分支构建重复消耗 Actions 分钟。GDPR 的公开发布、许可和更新边界见 [GDPR 在线更新策略](docs/gdpr-online-update.md)。

更新工作流默认只开 PR，不直接写入 `main`。金额突变、批量消失、来源滞后和开放冲突可以在合并前人工审核。

## 双语内容

看板右上角的语言按钮会切换完整视图，而不只是菜单。语言状态进入 URL，例如 `?lang=en&regulation=DMA&view=cases`，因此分享链接和 JSON 导出会保留当前语言。

已双语化的内容包括案件标题/摘要、程序事件、法律依据、监管机构、来源健康度、覆盖差距、案件时间线和证据标题/摘要。官方 URL、案号和原始路径保持不变；中文证据文字明确标记为译文，避免把译文误当成官方原文。新增来源应在 `data/translations.json` 为展示字段补充 `zh` / `en`。

左侧来源栏也是统一筛选入口：点击来源会把 `source=` 写入 URL，并同时过滤指标卡、程序事件、案件列表、召回/整改和 JSON 导出；重置筛选会清除来源条件。GDPR 的 `gdpr-fine-summary` 来源入口打开公开参考视图，可检索完整 3,202 条 ETid；参考行不灌入官方案件、程序事件或罚款统计。

### “来源覆盖健康度”的含义

看板里的“来源覆盖健康度”不是“欧盟执法案件覆盖率”，也不是全欧盟案件总数的完成百分比；它只衡量 11 个数据入口的可用性、时效和核验状态：`connected` 表示快照可读且通过校验，`stale` 表示本次同步失败但保留上次成功快照，`limited` 表示有监管入口但暂无足够公开逐案记录，`blocked` 表示当前不可进入公开构建或尚未接入。案件、程序事件、罚款和整改/召回仍按各自统一口径单独统计。

## GDPR 公开参考层与官方案件层

GDPR-Fine-Summary 的授权输入严格固定为 commit `ddd550408a472d40ebca4a74508924eac71d6b5a` 的 `outputs/20260721_update/GDPR Fine Summary.xlsx`。授权本地核对命令为：

```bash
npm run verify:gdpr-private
```

也可以通过 `GDPR_PRIVATE_ROOT=/absolute/path/to/GDPR-Fine-Summary` 指定本地 checkout。命令只从固定 Git blob 读取，核对 3,202 个连续且唯一的 ETid，并验证 ETid-128；不读取根目录旧表或分年表。

授权本地导出命令为：

```bash
npm run export:gdpr-public
npm run import
```

它只生成经过字段规范化和校验的 `data/gdpr-reference.json`，并保存来源 commit、快照日期、ETid、原始链接和许可信息。公开构建不会 checkout、读取或发布私有 workbook；它只读取已提交的公开 JSON，不把私有凭证带入 Actions、搜索索引、下载或 CI 制品。公开参考层按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 发布，署名为 `enforcementtracker.com, provided by CMS`；修改需要标注，并按相同许可共享。完整边界见 [`data/GDPR-REFERENCE-LICENSE.md`](data/GDPR-REFERENCE-LICENSE.md)。

看板同时保留独立官方证据层，例如 1&1 Telecom 的 BfDI 初始 €9,550,000 与波恩地方法院最终 €900,000 两阶段金额链。两层可以互相对照，但 3,202 条参考索引不是“官方案件总数”，也不进入官方罚款统计。

## 导入、暂存与回滚

- `npm run import`：对 10 个公开 checkout 做只读入口指纹检查，并读取已提交的 GDPR 公开参考 JSON；再把 `data/source-manifest.json`、`data/seed-records.json`、参考索引与通过官方证据交叉验证的 DSA 增量规范化到 `public/data/current-snapshot.json`；成功时更新 `data/snapshots/last-success.json`，失败或部分失败时只写 `data/snapshots/last-attempt.json`，保留上个成功快照。
- `npm run export:gdpr-public`：仅在有授权本地 GDPR checkout 时执行；从固定 Git blob 生成 3,202 条公开参考记录。它不是 Pages/CI 的运行时依赖。
- DSA 仅解析 `src/data/cases.ts` 的数据结构，永不执行上游代码。审核规则见 [DSA 增量导入](docs/dsa-incremental-import.md)。待审记录不计入案件/金额。
- `npm run import -- --fail=dma`：模拟来源同步失败；DMA 的上个成功记录继续可读并标成 `stale`，其他来源继续生成新快照。
- `npm run validate`：检查 11 个来源、案件身份、货币最小单位、证据链接、事件归属和未知金额。
- `npm test`：运行合同、导入回归、金额去重、URL 筛选/导出和覆盖文档测试。

## 统计口径

- 首页分开统计案件、程序事件、罚款决定、整改与召回；筛选会同时作用于指标、趋势、列表与 JSON 导出。
- Google Search `DMA.100193` €460m 与 Google Play `DMA.100075` €430m 是两项独立决定，同一新闻下合计 €890m；`DMA.100209` 是独立程序。
- X 的 €120m 只计一次；Grok 独立立案；Solocal `SAN-2025-001` 的 €900,000 是 GDPR + 法国 ePrivacy 实施法联合未分摊金额，只计一次，不拆入两个法源。
- 初始决定与上诉/法院后的有效金额分开；未知为 `null`，不当作 0；不同币种不相加。
- `minorUnits` 按币种最小单位存储；本版 EUR 使用 euro cent，展示层再格式化为 € / M / B。
- 1&1 Telecom 是独立官方决定回填的真实改判回归：BfDI 2019-11-27 €9,550,000、波恩地方法院 2020-11-11 €900,000；同一案件、同一处罚链，当前有效金额只计 €900,000。
- CRA / GPSR 的 Safety Gate 风险通报、召回、下架/禁售在独立视图显示，Safety Gate 不自动变成 CRA 案件。
- 首页统计日期为当前快照 `dataAsOf`；跨法规筛选可能重叠，不能把不同卡片直接相加成全欧盟总数。

## 交付文档

- [设计文档](docs/superpowers/specs/2026-11-29-eu-digital-enforcement-tracker-design.md)
- [实施计划](docs/superpowers/plans/2026-11-29-eu-digital-enforcement-tracker.md)
- [来源接入清单](docs/source-inventory.md)
- [覆盖差距审查](docs/coverage-gap.md)
- [EnforcementTracker 对标与借鉴方案](docs/benchmark-and-borrowing.md)
- [视觉来源与许可边界](docs/style-and-licensing.md)

## 11 个来源状态

当前快照将来源分为 `connected`、`stale`、`limited`、`blocked`；请在看板的 Coverage 页面查看本次快照、最近成功时间、记录数、commit 和具体原因。AI Act 远程仓库已按小写地址核验，但本地目录缺少 `.git`；CPC、DMA、Data Act 也缺少本地 `.git`，因此没有把未知本地 commit 填成占位值。
