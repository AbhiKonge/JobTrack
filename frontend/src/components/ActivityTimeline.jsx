import Icon from './Icon.jsx';

const activityLabels = {
  created: { title: 'Application created', icon: 'plus', tone: 'violet' },
  updated: { title: 'Application updated', icon: 'edit', tone: 'blue' },
  deleted: { title: 'Application deleted', icon: 'trash', tone: 'rose' },
};

function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Timestamp unavailable';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function ActivityItem({ activity }) {
  const display = activityLabels[activity.activityType] || activityLabels.updated;
  return (
    <article className="activity-item" key={activity._id}>
      <span className={`activity-icon activity-icon--${display.tone}`}>
        <Icon name={display.icon} size={16} />
      </span>
      <div className="activity-copy">
        <strong>{display.title}</strong>
        <span>{activity.companyName} · {activity.jobTitle}</span>
        <small>{formatTimestamp(activity.occurredAt)}</small>
      </div>
    </article>
  );
}

function ActivityTimeline({ activity = [], loading = false, error = '', onRetry, onSeeAll }) {
  return (
    <section className="panel activity-panel" aria-labelledby="recent-activity-title">
      <div className="panel-heading">
        <div><h2 id="recent-activity-title">Recent activity</h2><p>Little steps add up</p></div>
        <button type="button" className="quiet-icon-button" aria-label="Refresh recent activity" onClick={onRetry}>
          <Icon name="more" />
        </button>
      </div>
      {loading ? (
        <p className="activity-state" role="status">Loading recent activity…</p>
      ) : error ? (
        <div className="activity-state activity-state--error" role="alert">
          <span>{error}</span>
          <button type="button" className="text-button" onClick={onRetry}>Try again</button>
        </div>
      ) : activity.length > 0 ? (
        <div className="activity-list">{activity.map((item) => <ActivityItem key={item._id} activity={item} />)}</div>
      ) : (
        <p className="activity-state">Your activity will appear here when you add, update, or delete an application.</p>
      )}
      <button type="button" className="text-button activity-link" onClick={onSeeAll}>
        See all activity <Icon name="chevron" size={16} />
      </button>
    </section>
  );
}

export default ActivityTimeline;
