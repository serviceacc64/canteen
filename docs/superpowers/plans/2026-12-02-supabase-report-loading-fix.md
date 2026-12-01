# Supabase Report Loading Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore scalable report listing while preserving full report detail and yearly summary values.

**Architecture:** List routes fetch only mapped rows from `public.reports`; detail routes keep their existing child-table reads. Pure calculation/query helpers make the behavior testable with Node's built-in test runner, and an idempotent SQL migration backfills historical summary keys in `totals`.

**Tech Stack:** React 19, Vite 8, Supabase JS 2, Node 24 built-in test runner, PostgreSQL/JSONB

**Spec:** `docs/superpowers/specs/2026-12-02-supabase-report-loading-design.md`

## Global Constraints

- Preserve all existing keys in `reports.totals`.
- Do not change authentication, RLS, visuals, or dependencies.
- Historical SSS is the sum of operating-expense rows whose trimmed, case-insensitive label is `SSS of Helpers`.
- Child amounts are stored as centavos and summary totals are stored as peso values.

## Review Focus

- Empty report results return `[]` without child queries.
- Supabase parent-query errors still propagate.
- Missing or invalid row amounts contribute zero.
- SSS matching ignores surrounding whitespace and letter case but not different labels.
- The backfill preserves unrelated JSONB keys and produces zero for reports with no matching child rows.

---

### Task 1: Testable report summary calculations

**Files:**
- Create: `canteen-react/src/utils/reportTotals.js`
- Create: `canteen-react/test/reportTotals.test.js`
- Modify: `canteen-react/src/hooks/useFormCalc.js`
- Modify: `canteen-react/package.json`

**Interfaces:**
- Produces: `calculateReportTotals({ cashSalesRows, storePurchaseRows, storeConsignmentRows, operatingExpensesRows, salaryBreakdownRows }) -> totals object` including `sssTotal`.
- Consumes: row amounts in centavos and row labels from the existing entry form.

- [ ] **Step 1: Add the Node test script and failing totals tests**

Assert existing totals remain unchanged, `sssTotal` sums case/whitespace variants of `SSS of Helpers`, nonmatching labels are excluded, and invalid amounts add zero.

- [ ] **Step 2: Run `npm test -- test/reportTotals.test.js` and verify the missing module/export failure**

- [ ] **Step 3: Implement `calculateReportTotals` and make `useFormCalc` memoize that pure helper**

- [ ] **Step 4: Run the focused test and verify it passes**

### Task 2: Parent-only report listing

**Files:**
- Create: `canteen-react/src/services/reportQueries.js`
- Create: `canteen-react/test/reportQueries.test.js`
- Modify: `canteen-react/src/services/supabaseReportsApi.js:31-142`

**Interfaces:**
- Produces: `fetchReportSummaries(client) -> Promise<ReportSummary[]>` and `fromDbReport(row) -> ReportSummary`.
- Consumes: a Supabase-compatible client with `from('reports').select('*').order(...).order(...)`.

- [ ] **Step 1: Write failing query tests with a small fake fluent client**

Assert only `reports` is requested, mapped summaries contain no child-row arrays, empty data returns `[]`, and a supplied query error is rejected.

- [ ] **Step 2: Run `npm test -- test/reportQueries.test.js` and verify the missing module failure**

- [ ] **Step 3: Implement `fetchReportSummaries`/`fromDbReport`, call it from `getReports`, and keep `getReportById` on the shared mapper**

Delete the bulk ID collection, five child `.in(...)` calls, and grouping logic from `getReports` only.

- [ ] **Step 4: Run the focused query tests and verify they pass**

### Task 3: Yearly summaries and historical backfill

**Files:**
- Modify: `canteen-react/src/pages/YearlyReports.jsx:18-85`
- Create: `canteen-react/src/schema/migrations/003_backfill_report_summary_totals.sql`
- Create: `canteen-react/test/yearlyTotals.test.js`
- Create: `canteen-react/src/utils/yearlyTotals.js`

**Interfaces:**
- Produces: `groupReportsByYear(reports) -> yearly summary rows` using only `report.totals`.
- Consumes: `totalSales`, `totalExpenses`, `netProfit`, `salaryBreakdownTotal`, `sssTotal`, and `totalCashPurchases` from each report.

- [ ] **Step 1: Write failing yearly grouping tests**

Assert reports group by year and wages, SSS, purchases, sales, expenses, and profit come only from stored totals, with missing keys treated as zero.

- [ ] **Step 2: Run `npm test -- test/yearlyTotals.test.js` and verify the missing module failure**

- [ ] **Step 3: Implement `groupReportsByYear` and replace child-row aggregation in `YearlyReports`**

- [ ] **Step 4: Add the idempotent JSONB backfill migration**

For every report, merge `totalCashPurchases`, `salaryBreakdownTotal`, and `sssTotal` derived from child tables into `coalesce(totals, '{}'::jsonb)` without replacing unrelated keys.

- [ ] **Step 5: Run focused and full tests and verify they pass**

### Task 4: Full verification

**Files:**
- Verify only; no planned production edits.

**Interfaces:**
- Consumes: completed Tasks 1-3.
- Produces: evidence that tests, lint, and production compilation succeed.

- [ ] **Step 1: Run `npm test`**

- [ ] **Step 2: Run `npm run lint`**

- [ ] **Step 3: Run `npm run build`**

- [ ] **Step 4: Review `git diff --check` and `git diff --stat`**

- [ ] **Step 5: Report that migration `003_backfill_report_summary_totals.sql` must be executed in Supabase before deploying the parent-only frontend**
