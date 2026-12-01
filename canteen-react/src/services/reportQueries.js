export const fromDbReport = (report) => ({
  id: report.id,
  date: report.report_date,
  canteenLocation: report.canteen_location,
  remarks: report.remarks ?? '',
  totals: report.totals ?? {},
  createdAt: report.created_at,
  updatedAt: report.updated_at,
});

export const fetchReportSummaries = async (client) => {
  const { data, error } = await client
    .from('reports')
    .select('*')
    .order('report_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []).map(fromDbReport);
};
