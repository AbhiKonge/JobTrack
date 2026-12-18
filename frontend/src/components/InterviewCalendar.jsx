import { useState } from 'react';
import Icon from './Icon.jsx';

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function InterviewCalendar({ interviews = [], loading = false, error = '', onRetry, onSchedule, onEdit, onDelete, onBack }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(month.getFullYear(), month.getMonth(), 1 - mondayOffset);
  const days = Array.from({ length: 42 }, (_, index) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index));
  const byDay = new Map();
  for (const interview of interviews) {
    const day = dateKey(new Date(interview.scheduledAt));
    byDay.set(day, [...(byDay.get(day) || []), interview]);
  }
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(month);
  const monthInterviews = interviews.filter((interview) => {
    const date = new Date(interview.scheduledAt);
    return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
  });

  function moveMonth(amount) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  return (
    <section className="interview-calendar-page">
      <div className="activity-history-heading">
        <div>
          <span className="section-kicker">YOUR JOB SEARCH</span>
          <h2>Interview calendar</h2>
          <p>Keep every conversation and next step in view.</p>
        </div>
        <div className="calendar-page-actions">
          <button type="button" className="secondary-button" onClick={onBack}><Icon name="chevron" size={15} /> Back to dashboard</button>
          <button type="button" className="primary-button" onClick={onSchedule}><span>+</span> Schedule interview</button>
        </div>
      </div>

      <section className="panel calendar-panel" aria-label="Interview calendar">
        <div className="calendar-toolbar">
          <div><h3>{monthLabel}</h3><span>{monthInterviews.length} {monthInterviews.length === 1 ? 'interview' : 'interviews'} this month</span></div>
          <div className="calendar-month-controls">
            <button type="button" className="quiet-icon-button" aria-label="Previous month" onClick={() => moveMonth(-1)}><Icon name="chevron" size={17} className="calendar-prev" /></button>
            <button type="button" className="secondary-button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button>
            <button type="button" className="quiet-icon-button" aria-label="Next month" onClick={() => moveMonth(1)}><Icon name="chevron" size={17} /></button>
          </div>
        </div>
        {loading ? (
          <p className="activity-state" role="status">Loading interviews…</p>
        ) : error ? (
          <div className="activity-state activity-state--error" role="alert"><span>{error}</span><button type="button" className="text-button" onClick={onRetry}>Try again</button></div>
        ) : (
          <div className="calendar-grid" role="grid" aria-label={monthLabel}>
            {weekdayLabels.map((label) => <div key={label} className="calendar-weekday" role="columnheader">{label}</div>)}
            {days.map((day) => {
              const entries = byDay.get(dateKey(day)) || [];
              const inMonth = day.getMonth() === month.getMonth();
              return (
                <div key={dateKey(day)} className={`calendar-day ${inMonth ? '' : 'calendar-day--outside'}`} role="gridcell">
                  <span className={`calendar-day-number ${dateKey(day) === dateKey(new Date()) ? 'calendar-day-number--today' : ''}`}>{day.getDate()}</span>
                  <div className="calendar-day-events">
                    {entries.slice(0, 3).map((interview) => (
                      <div key={interview._id} className="calendar-event-row">
                        <button type="button" className="calendar-event" onClick={() => onEdit(interview)} title={`${interview.application?.companyName || 'Application'} · ${interview.application?.jobTitle || ''}`}>
                          <time>{new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(interview.scheduledAt))}</time>
                          <span>{interview.application?.companyName || 'Application'}</span>
                        </button>
                        <button type="button" className="calendar-event-delete" aria-label={`Delete ${interview.application?.companyName || 'interview'} interview`} onClick={() => onDelete(interview)}><Icon name="close" size={11} /></button>
                      </div>
                    ))}
                    {entries.length > 3 && <span className="calendar-overflow">+{entries.length - 3} more</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {!loading && !error && interviews.length === 0 && <p className="calendar-empty">No interviews scheduled yet. Add one to see it on your calendar.</p>}
      </section>
    </section>
  );
}

export default InterviewCalendar;
