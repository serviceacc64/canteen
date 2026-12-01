import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateReportTotals } from '../src/utils/reportTotals.js';

test('calculates report totals and matches the SSS label case-insensitively', () => {
  const totals = calculateReportTotals({
    cashSalesRows: [{ amount: 10000 }, { amount: 'invalid' }],
    storePurchaseRows: [{ amount: 2500 }],
    storeConsignmentRows: [{ amount: 1200 }],
    operatingExpensesRows: [
      { label: 'SSS of Helpers', amount: 300 },
      { label: '  sss OF helpers  ', amount: 200 },
      { label: 'Utility Expenses', amount: 500 },
      { label: 'SSS of Helpers', amount: 'invalid' },
    ],
    salaryBreakdownRows: [{ amount: 4000 }],
  });

  assert.deepEqual(totals, {
    totalSales: 100,
    totalCashPurchases: 25,
    payableToSupplier: 12,
    totalOperatingExpenses: 10,
    salaryBreakdownTotal: 40,
    sssTotal: 5,
    totalExpenses: 35,
    netProfit: 65,
  });
});

test('treats missing report sections as zero totals', () => {
  assert.deepEqual(calculateReportTotals({}), {
    totalSales: 0,
    totalCashPurchases: 0,
    payableToSupplier: 0,
    totalOperatingExpenses: 0,
    salaryBreakdownTotal: 0,
    sssTotal: 0,
    totalExpenses: 0,
    netProfit: 0,
  });
});
