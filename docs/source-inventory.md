# 11 个来源接入清单

本清单按 2026-11-29 本地 checkout 与只读 Git metadata 核验。`checkedOutCommit` 为空表示本地目录没有 `.git`，不是“已接通”的占位；这类来源仍只使用已有本地快照，并在产品内显示受限/滞后说明。

`npm run import` 会通过 `scripts/adapters/read-only.mjs` 对公开 checkout 的 declared data entry 做只读存在性、字节数和 SHA-256 指纹检查，并对 GDPR 公开参考 JSON 做独立指纹检查；结果写入 `data/staging/adapter-checks.json`。规范化案件/程序数据仍来自已核验的 source-backed snapshot，不执行原仓库代码，也不写回原目录。

| 来源 | 本地 checkout | checked-out commit | remote HEAD | 记录入口 | 记录数 / 载入 | 状态 |
|---|---|---|---|---|---:|---|
| DGA | `../DGA-enforcement-tracker` | `bf6e8375` | `b0091a2d` | `src/data/registry.ts` | 9 / 3 | connected |
| DORA | `../DORA-enforcement-tracker` | `2434ff8a` | `11699b66` | `src/data.js` / `public/data/records.json` | 8 / 2 | connected |
| NIS2 | `../NIS2-enforcement-tracker` | `f33a6fee` | `f33a6fee` | `src/data/nis2.ts` | 27 / 3 | connected |
| CPC | `../CPC-enforcement-tracker` | 不可核验（无 `.git`） | `6a41c0fa` | `src/data/cases.ts` | 13 / 2 | connected |
| AI Act | `../AIAct-enforcement-tracker` | 不可核验（无 `.git`） | `3fe88fdb` | `src/data/source-snapshot.json` | 13 / 1 | limited |
| DMA | `../dma-enforcement-tracker` | 不可核验（无 `.git`） | `f848343e` | `src/data/cases.ts` | 10 / 4 | stale |
| DSA | `../dsa-enforcement-tracker` | `b54395a2` | `dc803e0e` | `src/data/cases.ts` | 20 / 2 | connected |
| ePrivacy | `../ePrivacy-enforcement-Tracker` | `0c29eb31` | `c25fce80` | `src/data/cases.ts` | 34 / 1 | connected |
| Data Act | `../DataAct-enforcement-tracker` | 不可核验（无 `.git`） | `caf6b189` | `src/data/registry.ts` | 173 / 2 | limited |
| CRA / GPSR | `../CRA-enforcement-tracker` | `94b27042` | `94b27042` | `src/data/generated/safety-gate-snapshot.json` | 120 / 3 | connected |
| GDPR Fine Summary | `../GDPR-Fine-Summary`（仅授权导出） | `ddd55040` | `ddd55040` | `outputs/20260721_update/GDPR Fine Summary.xlsx` → `data/gdpr-reference.json` | 3,202 / 3,202 参考记录；1 个独立官方决定 | connected（参考层） |

许可：截至本次本地核验，11 个 checkout 均没有可确认的顶层 `LICENSE` 文件；DMA README 还明确建议补充许可证。总库因此不复制原仓库代码，只保存入口、来源链接、commit、raw path 和核验状态。

## GDPR 公开参考层边界

GDPR-Fine-Summary 的唯一允许输入仍是固定 commit `ddd550408a472d40ebca4a74508924eac71d6b5a` 中的 `outputs/20260721_update/GDPR Fine Summary.xlsx`。授权本地命令 `npm run verify:gdpr-private` 与 `npm run export:gdpr-public` 只读取该 Git blob，核对 3,202 个唯一连续 ETid；根目录旧表、2025/2026 分年表和其他导出不属于适配器输入。

公开构建不 checkout、读取或发布该 workbook，只读取已提交的规范化 JSON。公开参考层按 CC BY-NC-SA 4.0 发布，并明确标注它不是官方证据层；公开版仍单独保留独立官方证据核实的 1&1 Telecom 决定链，该案不使用 ETid 作为官方案号。

## 阻塞输入

- AI Act：远程仓库和 commit 已核验；仍缺本地 `.git` 与顶层 LICENSE，因此本地 checkout 的 provenance 仍显示受限。
- CPC / DMA / Data Act：请提供对应本地目录的 Git metadata 或 commit，才能把本地快照与远程 HEAD 做不可歧义的差异核验。
