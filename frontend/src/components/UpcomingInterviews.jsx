import Icon from './Icon.jsx';

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(date);
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Time unavailable';
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date);
}

function UpcomingInterviews({ interviews = [], loading = false, error = '', onRetry, onSchedule, onEdit, onDelete, onOpenCalendar }) {
  return (
    <section className="panel interviews-panel" aria-labelledby="upcoming-interviews-title">
      <div className="panel-heading">
        <div>
          <h2 id="upcoming-interviews-title">Upcoming interviews</h2>
          <p>Make a great impression</p>
        </div>
        <button type="button" className="quiet-icon-button" aria-label="Schedule an interview" onClick={onSchedule}>
          <Icon name="plus" />
        </button>
      </div>

      {loading ? (
        <p className="activity-state" role="status">Loading interviews…</p>
      ) : error ? (
        <div className="activity-state activity-state--error" role="alert">
          <span>{error}</span>
          <button type="button" className="text-button" onClick={onRetry}>Try again</button>
        </div>
      ) : interviews.length > 0 ? (
        <div className="interview-list">
          {interviews.slice(0, 4).map((interview) => (
            <article className="interview-item" key={interview._id}>
              <span className="company-mark interview-company-mark" aria-hidden="true">
                {(interview.application?.companyName || 'J').trim().slice(0, 1).toUpperCase()}
              </span>
              <div className="interview-copy">
                <strong>{interview.application?.companyName || 'Application'}<span> · {interview.application?.jobTitle || 'Position unavailable'}</span></strong>
                <div className="interview-meta">
                  <span><Icon name="calendar" size={14} />{formatDate(interview.scheduledAt)}</span>
                  <span><Icon name="clock" size={14} />{formatTime(interview.scheduledAt)}</span>
                </div>
                <span className="interview-type">{interview.type}</span>
              </div>
              <div className="interview-actions">
                <button type="button" className="quiet-icon-button" aria-label={`Edit ${interview.application?.companyName || 'interview'} interview`} onClick={() => onEdit(interview)}><Icon name="edit" size={15} /></button>
                <button type="button" className="quiet-icon-button interview-delete-button" aria-label={`Delete ${interview.application?.companyName || 'interview'} interview`} onClick={() => onDelete(interview)}><Icon name="trash" size={15} /></button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="interview-empty">
          <span className="interview-empty-icon"><Icon name="calendar" size={19} /></span>
          <strong>No interviews on your calendar</strong>
          <p>Schedule a meeting when an application moves forward.</p>
          <button type="button" className="text-button" onClick={onSchedule}>Schedule interview <Icon name="chevron" size={15} /></button>
        </div>
      )}

      <button type="button" className="calendar-link" onClick={onOpenCalendar}>
        <Icon name="calendar" size={16} />
        Open calendar
        <Icon name="arrow" size={14} />
      </button>
    </section>
  );
}

export default UpcomingInterviews;
