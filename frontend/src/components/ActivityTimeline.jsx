import Icon from './Icon.jsx';

function ActivityTimeline({ activity }) {
  return (
    <section className="panel activity-panel">
      <div className="panel-heading"><div><h2>Recent activity</h2><p>Little steps add up</p></div><button className="quiet-icon-button" aria-label="More activity options"><Icon name="more" /></button></div>
      <div className="activity-list">{activity.map((item) => <article className="activity-item" key={item.title}>
        <span className={`activity-icon activity-icon--${item.tone}`}><Icon name={item.icon} size={16} /></span>
        <div className="activity-copy"><strong>{item.title}</strong><span>{item.detail}</span><small>{item.time}</small></div>
      </article>)}</div>
      <button className="text-button activity-link">See all activity <Icon name="chevron" size={16} /></button>
    </section>
  );
}

export default ActivityTimeline;
