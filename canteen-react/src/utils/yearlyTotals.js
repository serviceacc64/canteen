const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const yearKey = (dateValue) => {
  if (!dateValue) return 'Unknown';
  const year = String(dateValue).slice(0, 4);
  return /^\d{4}$/.test(year) ? year : 'Unknown';
};

export const groupReportsByYear = (reports = []) => {
  const grouped = new Map();

  reports.forEach((report) => {
    const year = yearKey(report?.date);
    const totals = report?.totals ?? {};
    const current = grouped.get(year) ?? {
      year,
      count: 0,
      wages: 0,
      sss: 0,
      purchases: 0,
      totalSales: 0,
      totalExpenses: 0,
      netProfit: 0,
    };

    current.count += 1;
    current.wages += toNumber(totals.salaryBreakdownTotal);
    current.sss += toNumber(totals.sssTotal);
    current.purchases += toNumber(totals.totalCashPurchases);
    current.totalSales += toNumber(totals.totalSales);
    current.totalExpenses += toNumber(totals.totalExpenses);
    current.netProfit += toNumber(totals.netProfit);
    grouped.set(year, current);
  });

  return [...grouped.values()].sort((a, b) => b.year.localeCompare(a.year));
};
