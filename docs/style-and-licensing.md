# 视觉来源与许可边界

## 视觉来源

当前看板的视觉实现来自本仓库内的 React/CSS 代码，不是从外部模板或网页截图嵌入而来：

- 布局、颜色、间距、卡片、表格、响应式规则：`src/styles.css`
- 页面结构与交互：`src/App.tsx`、`src/components/`
- 图标：`src/components/Icon.tsx` 中的本地内联 SVG path
- 字体：CSS 的系统字体回退链；没有下载、打包或远程加载字体文件
- 当前仓库没有图片、远程 CSS、外部图标包、模板 HTML 或 `@import` 资产

因此，现阶段没有发现需要补充第三方素材署名的视觉资产。通用的深色后台、侧栏、指标卡和表格布局属于常见产品模式；本仓库的具体代码、文案编排和视觉组合仍应按项目作者的原创表达管理。

## 公开发布前的边界

1. **UI 代码**：当前仓库还没有选择项目开源许可证。若公开到 GitHub，默认不要把它当作“允许任意复制”；应由项目所有者选择并添加 LICENSE。
2. **npm 依赖**：React、React DOM、Vite、TypeScript 及类型包按各自许可证使用；发布时保留依赖清单，并在需要时生成第三方 notices。
3. **来源数据**：11 个来源的仓库代码、数据文件和许可证与本看板 UI 分开处理。当前清单中多数来源没有确认到顶层 LICENSE，因此总库不复制原仓库代码，只保留入口、commit、路径、来源链接和经过核验的统一记录。
4. **GDPR 私有输入**：`lonelyasacloud/GDPR-Fine-Summary` 的固定 workbook 只允许在授权本地路径核验。CMS 许可和发布范围确认前，公开构建、搜索、统计、下载、CI 制品和 Git 历史不包含该表或其派生数据；公开版仅收录独立官方证据支持的决定。
5. **名称与商标**：Google、X、Grok、Solocal、1&1 等名称只作为事实案件主体或来源检索字段使用，不表示与这些主体存在赞助、授权或背书关系；发布品牌图标或官方 logo 前应另行取得许可。

## 结论

基于当前仓库扫描，没有看到明显的模板、图片、图标或字体侵权来源；最需要在 GitHub 公开前处理的是项目 LICENSE、依赖 notices，以及 11 个来源数据是否允许再分发。此页是工程审计记录，不替代针对具体国家和商业发布场景的法律意见。

参考：[U.S. Copyright Office：What Does Copyright Protect?](https://www.copyright.gov/help/faq/faq-protect.html)、[EUIPO Copyright Knowledge Centre](https://www.euipo.europa.eu/en/copyright-knowledge-centre)、[EUR-Lex：Computer programs — legal protection](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=LEGISSUM%3Ami0016)。
