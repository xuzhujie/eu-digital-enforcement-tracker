# EU Digital Enforcement Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a local, runnable, evidence-first MVP that unifies eleven source projects behind one URL-filtered EU digital enforcement dashboard.

**Architecture:** A Vite/React/TypeScript client reads a generated normalized JSON snapshot. A Node ESM import pipeline reads checked-out source manifests and curated source fixtures, creates a staging diff, preserves the last successful snapshot on failure, and writes the current snapshot only after validation. Pure aggregation/filter logic is shared by the UI, export, and Node regression tests.

**Tech Stack:** React 18, Vite 6, TypeScript 5, Node ESM scripts, CSS modules via one project stylesheet, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-11-29-eu-digital-enforcement-tracker-design.md`

## Global Constraints

- Use the current workspace `/Users/xuzhujie/Documents/MyProjects/eu-digital-enforcement-tracker`; do not modify source checkouts.
- Keep the eleven sources in the unified product, including sources that expose only timelines, registers, calendars, rules, statistics, or limited public cases.
- Use source commit/path/raw record ID/evidence URL/verification status on every normalized source-backed record.
- Treat unknown as `null`; never add different currencies or unallocated joint fines; do not count proposed, requested, maximum, commitment, information-request, or transposition amounts as paid fines.
- Preserve the last successful snapshot on import failure and surface `stale`, `limited`, and `blocked` distinctly.
- No push, deploy, iframe, or remote write.

## Review Focus

- Shared decision announcement with two Google DMA decisions: test that the global fine metric is €890m, not €460m + €430m + a duplicate news row.
- Joint Solocal fine: test that €900,000 is displayed once and not allocated to GDPR and ePrivacy.
- Failed source import: test that the last verified rows stay readable and the source is marked stale.
- Court-adjusted fine: test initial and effective amount are separate and never summed.
- URL filter/export consistency: test every filter changes cards, trend, table, and exported rows together.

### Task 1: Scaffold app and normalized source contract

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`
- Create: `src/main.tsx`, `src/App.tsx`, `src/types.ts`
- Create: `data/source-manifest.json`, `data/seed-records.json`
- Create: `public/data/current-snapshot.json`
- Test: `tests/data-contract.test.mjs`

**Interfaces:**
- Produces `Snapshot`, `Source`, `CaseRecord`, `Procedure`, `Decision`, `Penalty`, `Event`, `Remedy`, `Recall`, `Evidence`, and `Conflict` JSON shapes.
- Produces eleven source rows with repository/path/commit/entry/license/update/status metadata.

- [ ] **Step 1: Write failing contract tests** for all eleven source IDs, non-empty source scopes, null-safe amounts, and the separate entity/authority/legal-basis arrays.
- [ ] **Step 2: Run `node --test tests/data-contract.test.mjs` and observe the expected missing-file failures.**
- [ ] **Step 3: Add the minimal Vite/TypeScript scaffold and seed snapshot contract.**
- [ ] **Step 4: Run the contract tests and `npm run build`.**

### Task 2: Normalize source fixtures and implement import/rollback

**Files:**
- Create: `scripts/import.mjs`, `scripts/normalize.mjs`, `scripts/validate.mjs`, `scripts/lib/snapshot.mjs`
- Create: `data/staging/.gitkeep`, `data/snapshots/.gitkeep`
- Modify: `data/source-manifest.json`, `data/seed-records.json`, `public/data/current-snapshot.json`
- Test: `tests/import-regression.test.mjs`

**Interfaces:**
- `normalizeSeed(seed, manifest) -> Snapshot`
- `validateSnapshot(snapshot) -> { ok, errors, warnings }`
- `importSnapshot({ failSourceIds?: string[] }) -> { status, snapshot, diff }`
- `computeDiff(previous, next) -> DiffSummary`

- [ ] **Step 1: Write failing tests** for idempotent re-import, Google DMA €890m deduplication, X/Grok separation, Solocal joint-unallocated handling, amount-change conflicts, and stale fallback.
- [ ] **Step 2: Run `node --test tests/import-regression.test.mjs` and observe failures.**
- [ ] **Step 3: Implement normalization, stable IDs, snapshot hashing, staging diff, atomic success write, and rollback preservation.**
- [ ] **Step 4: Run the regression tests, then `npm run import` and `npm run validate`.**

### Task 3: Implement shared aggregation, URL filters, and export

**Files:**
- Create: `src/lib/analytics.ts`, `src/lib/filters.ts`, `src/lib/export.ts`
- Modify: `src/types.ts`, `src/App.tsx`
- Test: `tests/filter-metrics.test.mjs`

**Interfaces:**
- `parseQuery(search) -> FilterState`
- `serializeQuery(filters) -> string`
- `filterSnapshot(snapshot, filters) -> FilteredView`
- `buildMetrics(filteredView) -> Metrics`
- `exportFiltered(snapshot, filters) -> string`

- [ ] **Step 1: Write failing tests** for URL round-trip, crossed filters, distinct case/event/remedy/recall counts, one-count joint fines, and unknown amounts.
- [ ] **Step 2: Run the focused Node tests and observe failures.**
- [ ] **Step 3: Implement pure aggregation/filter/export functions with date and currency guards.**
- [ ] **Step 4: Run `node --test tests/filter-metrics.test.mjs` and the full test suite.**

### Task 4: Build the unified dashboard and case evidence flow

**Files:**
- Create: `src/components/Sidebar.tsx`, `src/components/FilterBar.tsx`, `src/components/MetricCard.tsx`, `src/components/TrendPanel.tsx`, `src/components/ActivityList.tsx`, `src/components/CaseTable.tsx`, `src/components/CaseDrawer.tsx`, `src/components/CoveragePanel.tsx`, `src/components/StatusBadge.tsx`
- Create: `src/styles.css`
- Modify: `src/main.tsx`, `src/App.tsx`

**Interfaces:**
- Dashboard uses only `filterSnapshot` and `buildMetrics`; no view-specific data copies.
- Clicking a metric sets URL filters; clicking a case opens a stable `?case=<id>` drawer; export uses current URL filters.

- [ ] **Step 1: Add component-level smoke test fixtures for unfiltered and filtered states.**
- [ ] **Step 2: Implement the dark graphite command-center layout, responsive table, real filter controls, KPI links, trend, recent activity, source health, and evidence drawer.**
- [ ] **Step 3: Implement mobile-safe layout and keyboard/focus behavior.**
- [ ] **Step 4: Run `npm run build` and the browser smoke workflow.**

### Task 5: Add coverage gap review, README, and acceptance outputs

**Files:**
- Create: `docs/coverage-gap.md`, `docs/source-inventory.md`, `README.md`
- Modify: `src/components/CoveragePanel.tsx`, `data/source-manifest.json`
- Test: `tests/docs-acceptance.test.mjs`

**Interfaces:**
- Coverage output classifies each source as `现有来源覆盖`, `来源滞后`, `已检索但未找到公开案例`, or `有监管依据但暂无核实案件`.
- Coverage gap records include official link, search scope, geography, starting year, monitoring channel, and inclusion decision.

- [ ] **Step 1: Write tests** for the eleven-source status table, GPSR/Safety Gate distinction, RED/EAA review, candidate topics, P2B/PLD separation, and public export redaction.
- [ ] **Step 2: Implement the coverage-gap document and visible coverage/quality view.**
- [ ] **Step 3: Add README commands for `npm install`, `npm run import`, `npm run validate`, `npm test`, `npm run build`, and `npm run dev`.**
- [ ] **Step 4: Run the complete verification suite and review the final diff.**

## Completion Checklist

- [ ] `npm test` passes.
- [ ] `npm run validate` passes.
- [ ] `npm run build` passes.
- [ ] Browser smoke checks load, filter, open a case, export, and show source/coverage states.
- [ ] Regression scenarios match the user’s exact counting requirements.
- [ ] No source checkout or remote repository was modified.
