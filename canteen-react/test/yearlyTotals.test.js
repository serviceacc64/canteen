import test from 'node:test';
import assert from 'node:assert/strict';
import { groupReportsByYear } from '../src/utils/yearlyTotals.js';

test('groups yearly metrics from stored totals without reading child rows', () => {
  const grouped = groupReportsByYear([
    {
      date: '2026-01-10',
      totals: {
        totalSales: 100,
        totalExpenses: 40,
        netProfit: 60,
        salaryBreakdownTotal: 10,
        sssTotal: 2,
        totalCashPurchases: 25,
      },
      salaryBreakdownRows: [{ amount: 999999 }],
      operatingExpensesRows: [{ label: 'SSS of Helpers', amount: 999999 }],
      storePurchaseRows: [{ amount: 999999 }],
    },
    {
      date: '2026-08-15',
      totals: {
        totalSales: 50,
        totalExpenses: 20,
        netProfit: 30,
        salaryBreakdownTotal: 5,
        sssTotal: 1,
        totalCashPurchases: 12,
      },
    },
    {
      date: '2025-12-31',
      totals: { totalSales: 20, netProfit: 20 },
    },
  ]);

  assert.deepEqual(grouped, [
    {
      year: '2026',
      count: 2,
      wages: 15,
      sss: 3,
      purchases: 37,
      totalSales: 150,
      totalExpenses: 60,
      netProfit: 90,
    },
    {
      year: '2025',
      count: 1,
      wages: 0,
      sss: 0,
      purchases: 0,
      totalSales: 20,
      totalExpenses: 0,
      netProfit: 20,
    },
  ]);
});

test('groups missing dates under Unknown and missing totals as zero', () => {
  assert.deepEqual(groupReportsByYear([{ date: null }]), [{
    year: 'Unknown',
    count: 1,
    wages: 0,
    sss: 0,
    purchases: 0,
    totalSales: 0,
    totalExpenses: 0,
    netProfit: 0,
  }]);
});
