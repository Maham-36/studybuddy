import {
    BarChart3,
    BookOpen,
  CalendarDays,
  CheckSquare,
  Home,
  Leaf,
  MessageCircleHeart,
  Settings,
  Sparkles,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';

const navigation = [
  { label: 'Home', icon: Home, path: '/' },
  { label: 'Study', icon: Sparkles, path: '/study-space' },
  { label: 'Subjects', icon: BookOpen, path: '/subjects' },
  { label: 'Tasks', icon: CheckSquare, path: '/tasks' },
  { label: 'Calendar', icon: CalendarDays, path: '/calendar' },
  { label: 'Progress', icon: BarChart3, path: '/progress' },
  { label: 'Sanctuary', icon: Leaf, path: '/sanctuary' },
  { label: 'AI Buddy', icon: MessageCircleHeart, path: '/ai-buddy' },
];

function Sidebar() {
  const [userName, setUserName] = useState(() => {
    return localStorage.getItem('studybuddy-user-name') || '';
  });

  useEffect(() => {
    const syncName = () => {
      setUserName(localStorage.getItem('studybuddy-user-name') || '');
    };

    window.addEventListener('storage', syncName);
    window.addEventListener('studybuddy-name-changed', syncName);

    return () => {
      window.removeEventListener('storage', syncName);
      window.removeEventListener('studybuddy-name-changed', syncName);
    };
  }, []);

  const displayName = userName.trim() || 'friend';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <aside className="floating-sidebar">

      <div className="sidebar-brand">
        <div className="brand-mark">
          <Sparkles size={16} />
        </div>

        <span>StudyBuddy</span>
      </div>

      <nav className="floating-nav">

        {navigation.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={label}
            to={path}
            className={({ isActive }) =>
              `floating-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}

      </nav>

      <div className="sidebar-bottom">

        <NavLink
          to="/settings"
          className="floating-nav-item"
        >
          <Settings size={17} />
          <span>Settings</span>
        </NavLink>

        <div className="mini-profile">
          <div className="profile-avatar">
            {initial}
          </div>

          <div>
            <strong>{displayName}</strong>
            <small>keep growing ✦</small>
          </div>
        </div>

      </div>

    </aside>
  );
}

export default Sidebar;