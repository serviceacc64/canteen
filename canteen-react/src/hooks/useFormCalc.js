import { useMemo } from 'react';
import { calculateReportTotals } from '../utils/reportTotals';

const useFormCalc = ({ cashSalesRows, storePurchaseRows, storeConsignmentRows, operatingExpensesRows, salaryBreakdownRows }) => {
  const totals = useMemo(
    () => calculateReportTotals({
      cashSalesRows,
      storePurchaseRows,
      storeConsignmentRows,
      operatingExpensesRows,
      salaryBreakdownRows,
    }),
    [cashSalesRows, storePurchaseRows, storeConsignmentRows, operatingExpensesRows, salaryBreakdownRows],
  );

  return totals;
};

export default useFormCalc;
