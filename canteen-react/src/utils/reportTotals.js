const amountInPesos = (value) => {
  const amount = Number(value) / 100;
  return Number.isFinite(amount) ? amount : 0;
};

const sumByAmount = (rows = []) =>
  rows.reduce((total, row) => total + amountInPesos(row?.amount), 0);

const normalizeLabel = (value) => String(value ?? '').trim().toLowerCase();

export const calculateReportTotals = ({
  cashSalesRows = [],
  storePurchaseRows = [],
  storeConsignmentRows = [],
  operatingExpensesRows = [],
  salaryBreakdownRows = [],
} = {}) => {
  const totalSales = sumByAmount(cashSalesRows);
  const totalCashPurchases = sumByAmount(storePurchaseRows);
  const payableToSupplier = sumByAmount(storeConsignmentRows);
  const totalOperatingExpenses = sumByAmount(operatingExpensesRows);
  const salaryBreakdownTotal = sumByAmount(salaryBreakdownRows);
  const sssTotal = sumByAmount(
    operatingExpensesRows.filter((row) => normalizeLabel(row?.label) === 'sss of helpers'),
  );
  const totalExpenses = totalCashPurchases + totalOperatingExpenses;

  return {
    totalSales,
    totalCashPurchases,
    payableToSupplier,
    totalOperatingExpenses,
    salaryBreakdownTotal,
    sssTotal,
    totalExpenses,
    netProfit: totalSales - totalExpenses,
  };
};
