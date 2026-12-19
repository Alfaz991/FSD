import { Trash2 } from 'lucide-react';
import { formatCaseCode, formatReportDate } from '../utils.js';

export default function ReportTable({ reports, onRequestDelete }) {
  return (
    <div className="ledger-wrap">
      <table className="ledger-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Type</th>
            <th>Location</th>
            <th>Date</th>
            <th className="col-action">Action</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => {
            const isLost = report.reportType === 'Lost';
            return (
              <tr key={report._id}>
                <td>
                  <div className="table-item-name">{report.itemName}</div>
                  <div className="table-item-desc">{report.description}</div>
                  <span className="table-case-id">#{formatCaseCode(report._id)}</span>
                </td>
                <td>
                  <span className={`status-badge ${isLost ? 'badge--lost' : 'badge--found'}`}>
                    <span className="badge-dot" aria-hidden="true" />
                    {report.reportType}
                  </span>
                </td>
                <td className="table-location">{report.location}</td>
                <td className="mono-date table-date">{formatReportDate(report.date)}</td>
                <td className="col-action">
                  <button
                    type="button"
                    className="btn-delete btn-delete--compact"
                    onClick={() => onRequestDelete(report)}
                    aria-label={`Delete report for ${report.itemName}`}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
