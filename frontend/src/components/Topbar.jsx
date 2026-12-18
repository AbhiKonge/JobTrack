
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';

function Topbar({
  onMenuClick,
  searchValue,
  onSearch,
  user,
  onLogout,
}) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const initials = (user?.name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  async function handleLogout() {
    try {
      await onLogout();
    } catch {
      // AuthContext clears the local user even if the request fails.
    }

    navigate('/login', { replace: true });
  }

  return (
    <header className="topbar">
      <button
        className="mobile-menu icon-button"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Icon name="menu" />
      </button>

      <div className="greeting">
        <p>Welcome to JobTrack</p>
        <h1>Hello, {user?.name || 'User'}!</h1>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="mobile-search-trigger icon-button"
          aria-label="Search applications"
          aria-expanded={mobileSearchOpen}
          onClick={() => setMobileSearchOpen((open) => !open)}
        >
          <Icon name="search" size={18} />
        </button>

        <label className={`search-box ${mobileSearchOpen ? 'search-box--open' : ''}`}>
          <Icon name="search" size={18} />
          <input
            type="search"
            value={searchValue}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search applications..."
            aria-label="Search applications"
          />
          <kbd>Ctrl K</kbd>
        </label>

        <button
          type="button"
          className="icon-button notification-button"
          aria-label="Notifications"
        >
          <Icon name="bell" size={19} />
          <span className="notification-dot" />
        </button>

        <div className="topbar-profile">
          <button
            type="button"
            className="topbar-avatar"
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen((open) => !open)}
          >
            {initials}
            <span className="online-dot" />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-info">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>

              <button
                type="button"
                className="profile-logout"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
