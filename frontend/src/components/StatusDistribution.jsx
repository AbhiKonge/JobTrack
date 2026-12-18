import Icon from './Icon.jsx';

function StatusDistribution({ distribution }) {
  const total = distribution.reduce((sum, status) => sum + status.value, 0);
  let offset = 0;
  const segments = total === 0
    ? ['var(--slate-200) 0% 100%']
    : distribution.map((status) => {
      const start = offset;
      offset += (status.value / total) * 100;
      return `${status.color} ${start}% ${offset}%`;
    });

  return (
    <section className="panel distribution-panel">
      <div className="panel-heading"><div><h2>Application status</h2><p>Overview of your pipeline</p></div><button className="quiet-icon-button" aria-label="More chart options"><Icon name="more" /></button></div>
      <div className="donut-wrap">
        <div className="donut-chart" style={{ '--donut-stops': segments.join(', ') }} role="img" aria-label={`Application statuses for ${total} applications`}>
          <div className="donut-center"><strong>{total}</strong><span>Applications</span></div>
        </div>
      </div>
      <ul className="legend-list">{distribution.map((status) => <li key={status.label}><span className="legend-label"><i style={{ backgroundColor: status.color }} />{status.label}</span><strong>{status.value}</strong></li>)}</ul>
    </section>
  );
}

export default StatusDistribution;
