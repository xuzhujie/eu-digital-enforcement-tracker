# EU Digital Enforcement Tracker Design

## Intent

Build one evidence-first EU digital enforcement workbench for the eleven existing source projects. The product must let a researcher move from an overview metric to a filtered case list, then to the decision, timeline, and official evidence that supports the row. The first release is a local, read-only MVP: source checkouts remain untouched, normalized snapshots are versioned locally, and a failed source never deletes the last verified snapshot.

## Goals

- Provide one React/Vite entry point with a shared URL-filtered view for all eleven sources.
- Preserve the distinction between cases, procedures, decisions, penalties, regulators, entities, legal bases, events, recalls, and source evidence.
- Normalize currency in minor units, distinguish initial and effective amounts, and never count proposed/maximum/requested amounts as paid fines.
- Support repeatable local import, staging diff, validation, snapshot creation, stale-source fallback, rollback, and JSON export.
- Surface source coverage, data quality, conflicts, and coverage gaps without filling unknowns with zero.
- Include regression fixtures for the two Google DMA decisions, DMA.100209, X, Grok, and Solocal.

## Non-goals

- No remote writes, pushes, deployments, credentials, subscriptions, alerts, AI case summaries, graph views, or account/permission management.
- No automatic legal conclusion from a regulation text, directory, Safety Gate alert, commitment, information request, or member-state transposition record.
- No modification of the eleven source repositories or their deployments.

## Anti-goals

- Do not iframe or embed the legacy apps into the home page.
- Do not add a row to the case table merely because a source mentions a law or a possible penalty.
- Do not merge cases by company name or URL; identity is authority plus official reference, with a stable internal ID only where no reference exists.
- Do not add fines from multiple legal labels twice when the official decision gives one unallocated joint amount.

## Approaches considered

1. **Wrapper around the eleven existing apps.** Fastest visual integration, but it cannot enforce a shared model or guarantee consistent counts. Rejected.
2. **Central database with live remote crawlers.** Strong long-term platform, but network/deployment/authentication dependencies make it too risky for the first local acceptance. Deferred.
3. **Read-only adapters + normalized JSON snapshots + unified React/Vite UI.** Reuses source data structures where useful, works offline from checked-out projects, supports explicit stale/rollback states, and can later swap a file adapter for a remote adapter. Chosen.

## Product structure

- **Left rail:** source list with connected, stale, limited, and blocked states. Each row exposes source scope and last successful update.
- **Main workspace:** title, data-window metadata, shareable filters, four distinct metrics (cases, procedural events, fines decided, remedies/recalls), recent activity, trend, and cases table.
- **Right rail:** coverage health, source freshness, and unresolved review queue.
- **Case drawer:** stable case URL, official reference, authority, entity aliases, legal bases, decision/publication/verification dates, initial/effective amount, timeline, linked decisions and evidence.
- **Coverage page:** source status, region/year/channel scope, aggregate-only limitations, and gap candidates.
- **GPSR/Safety Gate view:** separate recalls, risk alerts, takedown/ban measures, and product-level records; never promoted to CRA cases automatically.

## Data model

`public/data/current-snapshot.json` is the UI contract. It contains separate arrays for:

- `sources`: repository/path/commit, data entry, license status, update method, freshness, coverage scope, record counts.
- `authorities`: regulator identity and country/role.
- `entities`: legal name, brand, aliases, parent/subsidiary/product links.
- `legalBases`: EU regulation/directive and national implementing provisions.
- `cases`: one case identity per authority + official reference, with stable URL slug and source links.
- `procedures`, `decisions`, `penalties`, `events`, `remedies`, `recalls`, `evidence`, and `conflicts`.

Amounts use `{ currency, minorUnits, display, stage, countable, allocationStatus }`. `stage` is `initial` or `effective`; `allocationStatus` is `exact`, `joint_unallocated`, or `not_applicable`. Unknown is `null`, not zero.

## Source boundary decisions

- DMA, DSA, ePrivacy and GDPR sample rows enter the case table. DGA, DORA, NIS2, Data Act, and AI Act primarily enter timeline/register/procedure views until a public, source-backed enforcement decision is verified.
- CPC is a coordination mechanism. Each case carries the actual UCPD/CRD/UCTD/Price Indication/Geo-blocking basis and is counted once even if several directives apply.
- CRA exposes Safety Gate product records and explicit “CRA cases not verified” coverage; Safety Gate alerts are not CRA enforcement cases.
- GDPR-Fine-Summary has two explicitly separated layers: a CC BY-NC-SA 4.0 licensed public reference snapshot with 3,202 ETids, and an independent official evidence layer. The public build reads only the committed normalized reference JSON; it never checks out the private workbook or credentials. Reference rows do not become official cases, events, or penalty totals.

## Visual system

- Near-black graphite surfaces, warm ivory type, slate secondary text, orange structure accent, blue/green/amber source states.
- Hairline borders, small radii, dense tables, restrained charting, no hero marketing treatment.
- Typography uses a neutral system sans with a compact mono treatment for case IDs, references, and snapshot timestamps.

## Acceptance scenarios

1. Google Search DMA.100193 (€460m) and Google Play DMA.100075 (€430m) are two decisions announced together; the global total counts €890m once. DMA.100209 remains independent.
2. X’s €120m DSA fine counts once; later remediation is an event on the same case; Grok remains a separate procedure.
3. Solocal SAN-2025-001 shows one €900,000 joint GDPR/ePrivacy fine with `joint_unallocated`; it is excluded from per-regime allocation totals.
4. Re-running import is idempotent; a failed source keeps its last good snapshot and becomes stale; a staged amount conflict is visible and not silently overwritten.
5. URL filters drive metric cards, trend, table, and export together; clearing filters restores the full snapshot.
