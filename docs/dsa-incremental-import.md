# DSA 增量导入：首条真实数据链

本阶段接入从上游 DSA 到总库的一条可复用的子集导入路径，不扩大法规，也不把上游记录全部自动公开。现有 X/Grok 种子保留。未审核记录计入暂存待审数量，不计入公开案件或金额。上游仓库未声明数据许可；公开结果中本适配器使用已复核的官方事实和自行撰写的摘要，不复制上游叙述。

- 读取 `SOURCE_ROOT/dsa/src/data/cases.ts`；未设置 `SOURCE_ROOT` 时读取 manifest 配置的同级仓库。只做 TypeScript AST 静态解析，不执行上游代码。两个声明入口依然生成文件指纹。
- `data/dsa-reviewed.json` 记录独立核实的官方证据和事实预期，不是无条件发布的案件种子。只有相应的原始 ID 真正出现且类型、关键日期和金额相符时才生成结构化案件。未审核案（包括尚未配置的罚款）等待独立审核。不要把这一条流水线的通过覆盖率当作整个 DSA 库的覆盖率。
- AliExpress 是一个案件、三个事件（启动、绑定承诺、罚款决定）、两个决定，其中只有 2026-07-20 的罚款决定含一笔 €550m。当前不据此声称已支付、不再可上诉、或确认法律收件主体。地域采用欧委会的 EU 执法范围，不抄上游主体国家字段。
- 重跑保持快照语义与稳定 ID；纯上游格式变化不影响案件/金额。当前刷新工作流仍允许只因指纹变化打开审核 PR，不能把这种 PR 当作有案件新增。
- 读不到入口、同 ID 重复、关键事实冲突或已发布上游行消失：保持上次已核实 DSA 案件，标记 stale，不覆盖 last-success。删除或撤销需有独立决定并审核；不是简单删源行。CI 校验提交中带来的快照与回归，不在未 checkout 上游的情况下重建所提交的发布结果。

## 验收

`node --test tests/dsa-upstream.test.mjs` 在隔离目录真实运行 import CLI：先无 AliExpress，随后新增真实案件 ID 对应的最小输入，再重跑、改格式、模拟消失/金额冲突/重复/不可读。预期 DSA 过滤下案件 1 → 2，罚款 €120m → €670m；导出与看板使用相同筛选口径。待审项无金额影响。完整数据使用本机上游的 `npm run import`，再 `npm run validate && npm test && npm run build`。

下一步才扩其他源：先把 PTS 的 programme snapshot 与逐案 ID 分开；AI Act 第 85 条内部收件与正式立案/制裁分开。两者不是用来补本次 DSA 案件总数的。

### 第二条真实记录：Temu

以同一规则接入 Temu：2026-05-28 第 34 条 €200m 罚款、2026-10-26 整改方案获批。获批不等于实施完成，也不等于又有罚款。2026-11-17 第 35 条措施初步认定不计入罚款；当前上游案件行未包含该事件，因此未为它生成公开案件或决定。CPC 程序也不并入 DSA。以只有 X + AliExpress 为对照，加入 Temu 后 DSA 正式案件从 2 到 3，罚款从 €670m 到 €870m；重跑不变。

## Dashboard year filter

Cases, linked decisions and penalties use the case decision-year cohort. The
fine total represents the known effective amount for that cohort, not cash
collected or a sum of amounts announced in that calendar year. Events, remedies
and recalls use their own dates. As a result, an activity in a filtered JSON
export can refer to a case outside the filtered `cases` array. The dashboard
still opens that case from the full snapshot and shows its entire history.
