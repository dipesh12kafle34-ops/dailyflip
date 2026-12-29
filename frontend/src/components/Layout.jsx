import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarClock,
  Timer,
  CheckSquare,
  Flame,
  BarChart3,
  BookMarked,
  Settings,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Today', icon: LayoutDashboard, end: true },
  { to: '/routine', label: 'Daily Routine', icon: CalendarClock },
  { to: '/focus', label: 'Focus Timer', icon: Timer },
  { to: '/tasks', label: 'Assignments & Exams', icon: CheckSquare },
  { to: '/habits', label: 'Habits & Streaks', icon: Flame },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/journal', label: 'Reflection', icon: BookMarked },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = (user?.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">D</div>
          <div className="brand-text">
            <strong>DailyFlip</strong>
            <span>Student Routine OS</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ marginLeft: 'auto', display: drawerOpen ? 'grid' : 'none' }}
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-chip-info">
              <strong>{user?.name}</strong>
              <span>{user?.major || 'Student'}</span>
            </div>
          </div>
          <div className="sidebar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={toggleTheme}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={logout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-header">
          <button
            type="button"
            className="icon-btn bordered"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>
          <strong style={{ fontSize: 16, fontWeight: 800 }}>DailyFlip</strong>
          <button
            type="button"
            className="icon-btn bordered"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
