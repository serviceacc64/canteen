# Supabase Report Loading Fix

## Intent

Restore report data in the application as the database grows, without placing every report ID into oversized child-table query URLs or silently losing existing yearly metrics.

## Goals

- Dashboard, daily records, and monthly reports load from `public.reports` only.
- Opening or editing one report continues to load its five child sections through `getReportById(id)`.
- Yearly wages, purchases, and SSS remain correct without bulk-loading all child rows.
- Existing records receive the summary values needed by the parent-only list query.
- Supabase read failures are retained by the hook for later UI handling, but this change does not alter the interface.

## Non-goals

- No visual redesign or new UI state in this fix.
- No changes to authentication or RLS policies.
- No dependency additions or broad service refactor.
- No optimization of the on-demand monthly/yearly detail export flow.

## Constraints

- Existing `reports.totals` JSONB data must remain intact.
- Historical SSS totals must be derived from operating-expense rows labeled `SSS of Helpers`.
- Browser code must continue using only the publishable/anonymous Supabase key.

## Approaches

1. **Parent-only list reads plus stored summaries (selected).** `getReports()` returns mapped `reports` rows only. New saves include `sssTotal`; yearly cards use values from `totals`. A SQL migration backfills summary keys for historical rows. This is the smallest scalable design.
2. **Chunk the child-table `.in(...)` filters.** This avoids oversized URLs but still transfers all child data, generates many requests, and can encounter row limits. Rejected as a temporary patch.
3. **Add a database RPC/view for yearly aggregation.** Scales well but adds a separate API and more database surface than this bug requires. Deferred unless reporting requirements become more complex.

## Design

- Simplify `getReports()` to its original parent query and `fromDbReport` mapping.
- Extend form totals with `sssTotal`, calculated from operating-expense rows whose normalized label is `SSS of Helpers`.
- Make yearly cards read `salaryBreakdownTotal`, `totalCashPurchases`, and `sssTotal` from each report's `totals` object.
- Add an idempotent SQL migration that updates those three JSONB keys from existing child tables while preserving every other key in `totals`.
- Add focused tests for summary calculation and parent-only report loading using Node's built-in test runner; no new package is needed.

## Success Criteria

- Listing reports performs no bulk child-table query.
- A report detail still contains all five child sections.
- New reports store yearly summary keys.
- The migration preserves existing totals and backfills historical yearly summary keys.
- Tests, lint, and production build pass.
