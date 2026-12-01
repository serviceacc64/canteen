-- Backfill summary keys used by parent-only report list queries.
-- Existing totals keys are preserved; rerunning this migration is safe.

update public.reports as report
set totals = coalesce(report.totals, '{}'::jsonb) || jsonb_build_object(
  'totalCashPurchases', coalesce((
    select sum(purchase.amount) / 100.0
    from public.report_store_purchases as purchase
    where purchase.report_id = report.id
  ), 0),
  'salaryBreakdownTotal', coalesce((
    select sum(salary.amount) / 100.0
    from public.report_salary_breakdown as salary
    where salary.report_id = report.id
  ), 0),
  'sssTotal', coalesce((
    select sum(expense.amount) / 100.0
    from public.report_operating_expenses as expense
    where expense.report_id = report.id
      and lower(btrim(expense.label)) = 'sss of helpers'
  ), 0)
);
