import Icon from './Icon.jsx';

const navigation = [
  { label: 'Dashboard', icon: 'grid' },
  { label: 'My Applications', icon: 'briefcase', count: '48' },
  { label: 'Add Application', icon: 'plus' },
  { label: 'Analytics', icon: 'chart' },
  { label: 'Calendar', icon: 'calendar' },
];

function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  return (
    <>
      {isOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <a className="brand" href="#dashboard" onClick={(event) => event.preventDefault()} aria-label="JobTrack home">
          <span className="brand-mark"><Icon name="briefcase" size={21} /></span>
          <span className="brand-name">jobtrack<span>.</span></span>
        </a>

        <div className="workspace-switcher">
          <span className="workspace-avatar">A</span>
          <span className="workspace-copy"><strong>Abhishek's space</strong><small>Personal workspace</small></span>
          <Icon name="down" size={16} className="muted-icon" />
        </div>

        <p className="nav-label">Workspace</p>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.label} className={`nav-item ${activePage === item.label ? 'nav-item--active' : ''}`} onClick={() => { onNavigate(item.label); onClose(); }}>
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.count && <span className="nav-count">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-tip">
          <span className="tip-icon"><Icon name="sparkles" size={17} /></span>
          <strong>Stay on top of your search</strong>
          <p>Keep your applications organized and your next opportunity close.</p>
          <button onClick={() => onNavigate('Analytics')}>Explore insights <Icon name="arrow" size={14} /></button>
        </div>
        <button className={`nav-item settings-link ${activePage === 'Settings' ? 'nav-item--active' : ''}`} onClick={() => onNavigate('Settings')}>
          <Icon name="settings" size={19} /><span>Settings</span>
        </button>
        <button className="sidebar-profile" onClick={() => onNavigate('Profile')}>
          <span className="profile-avatar">AK</span>
          <span className="profile-copy"><strong>Abhishek Konge</strong><small>Free plan</small></span>
          <Icon name="more" size={19} className="muted-icon" />
        </button>
      </aside>
    </>
  );
}

export default Sidebar;
