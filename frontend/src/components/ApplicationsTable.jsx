import Icon from './Icon.jsx';
import ApplicationsToolbar from './ApplicationsToolbar.jsx';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function ApplicationsTable({
  applications = [],
  loading,
  error,
  onRetry,
  status,
  search,
  onStatusChange,
  sort,
  onSortChange,
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <section className="panel applications-panel" id="applications-panel">
      <div className="panel-heading">
        <div><h2>My applications</h2><p>Every opportunity, all in one place</p></div>
        <span className="application-count">{applications.length} total</span>
      </div>
      <ApplicationsToolbar
        status={status}
        onStatusChange={onStatusChange}
        sort={sort}
        onSortChange={onSortChange}
      />
      {error && <div className="application-load-error" role="alert"><span>{error}</span><button type="button" onClick={onRetry}>Try again</button></div>}
      <div className="table-wrap">
        <table className="applications-table">
          <thead><tr><th>Company</th><th>Position</th><th>Applied</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
          <tbody>
            {loading && <tr><td className="table-state-cell" colSpan="5">Loading applications…</td></tr>}
            {!loading && applications.length === 0 && <tr><td className="table-state-cell" colSpan="5">{status || search ? 'No applications match your search or filters.' : 'No applications yet. Add one to get started.'}</td></tr>}
            {!loading && applications.map((application) => (
            <tr key={application._id}>
              <td><div className="company-cell"><span className="company-mark" aria-hidden="true">{application.companyName?.slice(0, 1).toUpperCase() || '?'}</span><strong>{application.companyName}</strong></div></td>
              <td className="position-cell">{application.jobTitle}</td>
              <td className="date-cell">{formatDate(application.applicationDate)}</td>
              <td><span className={`status-badge status-badge--${application.status.toLowerCase()}`}><i />{application.status}</span></td>
              <td><div className="row-actions">
                <button type="button" className="quiet-icon-button" aria-label={`View ${application.companyName} application`} onClick={() => onView(application)}><Icon name="eye" size={17} /></button>
                <button type="button" className="quiet-icon-button" aria-label={`Edit ${application.companyName} application`} onClick={() => onEdit(application)}><Icon name="edit" size={16} /></button>
                <button type="button" className="quiet-icon-button row-delete-button" aria-label={`Delete ${application.companyName} application`} onClick={() => onDelete(application)}><Icon name="trash" size={16} /></button>
              </div></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}

export default ApplicationsTable;
