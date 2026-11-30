# GDPR Fine Summary 在线更新边界

## 结论

现在可以公开，但要公开“经过许可、可追溯的参考层”，而不是把私有 workbook 当作公开构建的运行时依赖。项目采用两层：

1. **公开参考层**：固定 commit `ddd550408a472d40ebca4a74508924eac71d6b5a` 中的
   `outputs/20260721_update/GDPR Fine Summary.xlsx`，经授权本地导出为
   `data/gdpr-reference.json`，保留 3,202 条连续 ETid、原始链接、来源快照日期和许可信息。
2. **官方证据层**：只有通过官方公告、决定或法院文书核验的案件、决定、事件和处罚进入官方统计；参考层不自动变成案件，也不进入罚款合计。

EnforcementTracker 的公开许可标注为 CC BY-NC-SA 4.0，要求署名、非商业使用和相同方式共享；仓库保留 [数据许可说明](../data/GDPR-REFERENCE-LICENSE.md)。这是一项工程发布判断，不替代具体商业场景的法律意见。

## 可复现的公开发布链

授权本地 checkout 存在时运行：

```bash
npm run verify:gdpr-private
npm run export:gdpr-public
npm run import
npm run validate
npm test
npm run build
```

`verify:gdpr-private` 和 `export:gdpr-public` 只读取固定 Git blob；不读取根目录旧表、分年表或其他导出。导出脚本检查 Sheet1、表头、ETid 唯一性和 ETid-1 至 ETid-3202 的连续覆盖，然后把规范化结果写入已批准的公开 JSON。

GitHub Pages、Pull Request CI 和公开 Actions 只读取仓库内已提交的 `data/gdpr-reference.json`，不 checkout 私有仓库、不需要私有凭证，也不把 workbook 放入缓存、搜索索引、下载或 CI 制品。这样“公开可比较”与“私有原始输入不进入公开构建”可以同时成立。

## 更新与回滚

以后更新先在有授权的环境生成候选 JSON，再做暂存差异：新增、修改、疑似删除、金额变化、ETid 断号、结构变化和许可变化都进入人工审核。只有审查通过后才提交公开快照；单次缺失不自动删行，失败继续读取上次验证通过的快照。`data/snapshots/last-success.json` 与 `public/data/current-snapshot.json` 保留可回滚的成功状态。

公开看板显示两个日期：来源参考快照日期（当前为 2026-07-21）和总库最近成功更新时间。这样用户拿看板与 EnforcementTracker 对比时，能区分“同一来源的不同快照”与“官方案件层口径差异”。

## 不采用的方案

不采用“公开总库 Actions 使用 PAT 直接 checkout 私有 GDPR 仓库”。这会让凭证、缓存、日志、制品和 Actions 权限边界同时变复杂；页面上隐藏并不能消除公开构建链路泄露原表的风险。

## Actions 配额策略

总库 workflow 已按以下原则收紧：

- 公开来源从工作日每日刷新改为每周一次；紧急更新使用人工触发；
- 同一时刻只允许一个刷新，避免重复运行消耗分钟；
- 单次刷新有 20 分钟硬上限；
- 先读取来源指纹和语义 diff；无新增、修改、疑似删除、金额变化、冲突或入口指纹变化时，不安装依赖、不跑测试、不构建、不创建 PR；
- 公开 CI 只在 Pull Request 或人工触发时运行，避免与 Pages 的主分支构建重复计费；
- 公开看板不因页面访问而读取私有表；需要更新时只提交经过审核的公开参考 JSON。

这些限制不会改变当前公开快照，也不会自动购买额外额度。配额重置前，公开版继续读取最近一次成功快照。

## 参考层的展示约束

- 参考表支持 ETid、DPA、国家、年份和公司名检索，原始 ET Link 与 DPA Link 可回溯。
- 参考记录显示“参考快照”标识，并与官方案件表、官方金额卡分开。
- 参考行中的金额可以用于逐行对照，但不汇入官方罚款合计；未知金额保留为空，不当作 0。
- 公开产品不展示私有核验备注，不把原始 workbook 重新上传到 Releases、Artifacts 或 Pages。
