import { Calendar, MapPin, Trash2 } from 'lucide-react';
import { formatCaseCode, formatReportDate } from '../utils.js';

export default function ReportCard({ report, onRequestDelete, index }) {
  const isLost = report.reportType === 'Lost';

  return (
    <article
      className={`report-card ${isLost ? 'report-card--lost' : 'report-card--found'}`}
      style={{ '--stagger': `${Math.min(index, 12) * 50}ms` }}
    >
      <div className="card-morph-glow" aria-hidden="true" />
      <div className="card-punch" aria-hidden="true" />

      <div className="card-top">
        <span className={`status-badge ${isLost ? 'badge--lost' : 'badge--found'}`}>
          <span className="badge-dot" aria-hidden="true" />
          {report.reportType}
        </span>
        <span className="case-code">#{formatCaseCode(report._id)}</span>
      </div>

      <h3 className="card-title">{report.itemName}</h3>
      <p className="card-desc">{report.description}</p>

      <div className="card-divider" aria-hidden="true" />

      <dl className="card-meta">
        <div className="meta-line">
          <dt>
            <MapPin size={14} aria-hidden="true" />
            <span className="sr-only">Location</span>
          </dt>
          <dd>{report.location}</dd>
        </div>
        <div className="meta-line">
          <dt>
            <Calendar size={14} aria-hidden="true" />
            <span className="sr-only">Date</span>
          </dt>
          <dd className="mono-date">{formatReportDate(report.date)}</dd>
        </div>
      </dl>

      <div className="card-footer">
        <button
          type="button"
          className="btn-delete"
          onClick={() => onRequestDelete(report)}
          aria-label={`Delete report for ${report.itemName}`}
        >
          <Trash2 size={14} />
          <span>Mark Returned / Delete</span>
        </button>
      </div>
    </article>
  );
}
