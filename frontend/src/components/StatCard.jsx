import Icon from './Icon.jsx';

function StatCard({ stat }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon--${stat.tone}`}><Icon name={stat.icon} size={19} /></div>
      <div className="stat-label-row"><span>{stat.label}</span><button className="quiet-icon-button" aria-label={`More about ${stat.label}`}><Icon name="more" size={18} /></button></div>
      <div className="stat-value-row"><strong>{stat.value}</strong><span className={`stat-change stat-change--${stat.tone}`}>{stat.change}</span></div>
      <span className="stat-note">{stat.note}</span>
    </article>
  );
}

export default StatCard;
