import { Bell, Search } from 'lucide-react';

function TopBar() {
  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search your study space..."
        />
      </div>

      <div className="topbar-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <button className="profile-button">
          <span className="profile-avatar">M</span>
          <span>Mahii</span>
        </button>
      </div>
    </header>
  );
}

export default TopBar;