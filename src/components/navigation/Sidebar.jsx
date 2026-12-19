import {
    BarChart3,
    BookOpen,
  CalendarDays,
  CheckSquare,
  Home,
  Leaf,
  MessageCircleHeart,
  Settings, Ellipsis,
  Sparkles,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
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

  const [open,setOpen]=useState(false)
  const {pathname}=useLocation()
  const main=[navigation[0],navigation[1],navigation[7],navigation[4]]
  const extra=[navigation[2],navigation[3],navigation[5],navigation[6],{path:'/settings',label:'Settings',icon:Settings}]
  function link({path,label,icon:Icon}){
    return <NavLink key={path} to={path} className="floating-nav-item" onClick={()=>setOpen(false)}>
      <Icon size={18}/><span>{label}</span>
    </NavLink>
  }
  useEffect(()=>{
    const close=e=>{if(e.key==='Escape'||(e.type==='pointerdown'&&!e.target.closest('.floating-nav'))) setOpen(false)}
    document.addEventListener('pointerdown',close)
    document.addEventListener('keydown',close)
    return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close)}
  },[])
  return (
    <aside className="floating-sidebar">
      <div className="sidebar-brand"><div className="brand-mark"><Sparkles size={16}/></div>StudyBuddy</div>
      <nav className="floating-nav">
        {main.map(link)}
        <button className={'floating-nav-item '+(extra.some(i=>pathname.startsWith(i.path))?'active':'')} aria-expanded={open} onClick={()=>setOpen(!open)}><Ellipsis size={18}/><span>More</span></button>
        {open && <div className="more-links">{extra.map(link)}</div>}
      </nav>
      <div className="sidebar-bottom">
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