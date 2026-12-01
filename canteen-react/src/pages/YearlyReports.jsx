import { useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Calendar, 
  Eye, 
  Trash2, 
  FileText, 
  TrendingUp, 
  BarChart3,
  Award,
  ChevronRight
} from "lucide-react";
import Button from "../components/common/Button";
import useReports from "../hooks/useReports";
import { formatPeso } from "../utils/format";
import { groupReportsByYear } from "../utils/yearlyTotals";
import "../css/YearlyReport.css";

const yearKey = (dateValue) => {
  if (!dateValue) return "Unknown";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return `${date.getFullYear()}`;
};

const YearlyReports = () => {
  const { reports, loading, removeReport } = useReports();

  const grouped = useMemo(() => groupReportsByYear(reports), [reports]);

  const onDelete = async (year) => {
    const confirmed = window.confirm(
      `Delete every record for ${year}? This can't be undone.`,
    );
    if (!confirmed) return;

    try {
      const reportsToDelete = reports.filter(
        (report) => yearKey(report.date) === year,
      );
      for (const report of reportsToDelete) {
        await removeReport(report.id);
      }
    } catch {
      window.alert("Couldn't delete the records. Try again.");
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading records…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page yearly-reports">
      <header className="page-header">
        <div className="page-header__left">
          <div className="page-header__main">
            <h1 className="page-header__title">Yearly reports</h1>
            <p className="page-header__subtitle">A year at a glance</p>
          </div>
        </div>
        <div className="page-header__actions">
          <div className="stats-badge">
            <Award size={14} />
            <span>{grouped.length} years on file</span>
          </div>
        </div>
      </header>

      {grouped.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-card__icon">
            <FileText size={48} />
          </div>
          <h3>No yearly records yet</h3>
          <p>Record entries to build up your yearly reports.</p>
        </div>
      ) : (
        <div className="yearly-grid">
          {grouped.map((row) => (
            <div className="yearly-card" key={row.year}>
              <div className="yearly-card__header">
                <div className="yearly-card__year-badge">{row.year}</div>
                <div className="yearly-card__badge">{row.count} entries</div>
              </div>

              <div className="yearly-card__summary">
                <div className="summary-block">
                  <span className="summary-block__label">Sales</span>
                  <span className="summary-block__value">{formatPeso(row.totalSales)}</span>
                </div>
                <div className="summary-block">
                  <span className="summary-block__label">Expenses</span>
                  <span className="summary-block__value">{formatPeso(row.totalExpenses)}</span>
                </div>
              </div>

              <div className="yearly-card__metrics">
                <div className="metric-item">
                  <span className="metric-item__label">Wages</span>
                  <span className="metric-item__value">{formatPeso(row.wages)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-item__label">SSS</span>
                  <span className="metric-item__value">{formatPeso(row.sss)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-item__label">Purchases</span>
                  <span className="metric-item__value">{formatPeso(row.purchases)}</span>
                </div>
              </div>

              <div className="yearly-card__profit">
                <div className="profit-info">
                  <span className="profit-label">Net profit</span>
                  <div className="profit-amount">{formatPeso(row.netProfit)}</div>
                </div>
                <div className="yearly-card__actions">
                  <Link to={`/view/yearly/${row.year}`} className="btn-icon" title="View">
                    <Eye size={18} />
                  </Link>
                  <button 
                    onClick={() => onDelete(row.year)} 
                    className="btn-icon btn-icon--danger" 
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default YearlyReports;


