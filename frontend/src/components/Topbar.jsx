import { useState } from 'react';
import Icon from './Icon.jsx';

function Topbar({ onMenuClick, searchValue, onSearch }) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenuClick} aria-label="Open navigation"><Icon name="menu" /></button>
      <div className="greeting">
        <p>Thursday, December 17, 2026</p>
        <h1>Good morning, Abhishek! <span>☀️</span></h1>
      </div>
      <div className="topbar-actions">
        <button
          type="button"
          className="mobile-search-trigger icon-button"
          aria-label="Search applications"
          aria-expanded={mobileSearchOpen}
          onClick={() => setMobileSearchOpen((open) => !open)}
        ><Icon name="search" size={18} /></button>
        <label className={`search-box ${mobileSearchOpen ? 'search-box--open' : ''}`}>
          <Icon name="search" size={18} />
          <input type="search" value={searchValue} onChange={(event) => onSearch(event.target.value)} placeholder="Search applications..." aria-label="Search applications" />
          <kbd>⌘ K</kbd>
        </label>
        <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" size={19} /><span className="notification-dot" /></button>
        <button className="topbar-avatar" aria-label="Open profile menu">AK<span className="online-dot" /></button>
      </div>
    </header>
  );
}

export default Topbar;
