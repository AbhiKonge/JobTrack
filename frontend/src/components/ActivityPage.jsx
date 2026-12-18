import Icon from './Icon.jsx';
import { ActivityItem } from './ActivityTimeline.jsx';

function ActivityPage({
  activity = [],
  pagination,
  page = 1,
  loading = false,
  error = '',
  onRetry,
  onPageChange,
  onBack,
}) {
  const totalPages = Math.max(pagination?.totalPages || 0, 1);
  const total = pagination?.total || 0;

  return (
    <section className="activity-history">
      <div className="activity-history-heading">
        <div>
          <span className="section-kicker">YOUR JOB SEARCH</span>
          <h2>All activity</h2>
          <p>A history of changes to your job applications.</p>
        </div>
        <button type="button" className="secondary-button" onClick={onBack}>
          <Icon name="chevron" size={15} /> Back to dashboard
        </button>
      </div>

      <section className="panel activity-history-panel" aria-label="Application activity history">
        <div className="activity-history-summary">
          <strong>{total} {total === 1 ? 'event' : 'events'}</strong>
          <button type="button" className="text-button" onClick={onRetry}>Refresh</button>
        </div>
        {loading ? (
          <p className="activity-state" role="status">Loading activity…</p>
        ) : error ? (
          <div className="activity-state activity-state--error" role="alert">
            <span>{error}</span>
            <button type="button" className="text-button" onClick={onRetry}>Try again</button>
          </div>
        ) : activity.length > 0 ? (
          <div className="activity-list activity-page-list">
            {activity.map((item) => <ActivityItem key={item._id} activity={item} />)}
          </div>
        ) : (
          <p className="activity-state">No activity yet. Add an application to start your history.</p>
        )}
        {!loading && !error && total > 0 && (
          <nav className="activity-pagination" aria-label="Activity pages">
            <button
              type="button"
              className="secondary-button"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
            >
              Previous
            </button>
            <span>Page {page} of {totalPages}</span>
            <button
              type="button"
              className="secondary-button"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </section>
  );
}

export default ActivityPage;
