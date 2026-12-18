import Icon from './Icon.jsx';

function UpcomingInterviews({ interviews }) {
  return (
    <section className="panel interviews-panel" aria-labelledby="upcoming-interviews-title">
      <div className="panel-heading">
        <div>
          <h2 id="upcoming-interviews-title">Upcoming interviews</h2>
          <p>Make a great impression</p>
        </div>
        <button className="quiet-icon-button" aria-label="More interview options">
          <Icon name="more" />
        </button>
      </div>

      <div className="interview-list">
        {interviews.map((interview) => (
          <article className="interview-item" key={interview.company}>
            <span className={`company-mark company-mark--${interview.color}`} aria-hidden="true">
              {interview.mark}
            </span>
            <div className="interview-copy">
              <strong>
                {interview.company}<span> · {interview.role}</span>
              </strong>
              <div className="interview-meta">
                <span><Icon name="calendar" size={14} />{interview.date}</span>
                <span><Icon name="clock" size={14} />{interview.time}</span>
              </div>
            </div>
            <span className="interview-type">{interview.type}</span>
          </article>
        ))}
      </div>

      <button className="calendar-link">
        <Icon name="calendar" size={16} />
        Open calendar
        <Icon name="arrow" size={14} />
      </button>
    </section>
  );
}

export default UpcomingInterviews;
