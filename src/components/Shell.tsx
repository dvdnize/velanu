import { NavLink, Outlet } from 'react-router-dom';
import { IconBook, IconCards, IconChat, IconCheck, IconHome, Seal } from './icons';

const tabs = [
  { to: '/', label: 'Home', icon: IconHome, end: true },
  { to: '/dictionary', label: 'Words', icon: IconBook, end: false },
  { to: '/phrases', label: 'Phrases', icon: IconChat, end: false },
  { to: '/cards', label: 'Cards', icon: IconCards, end: false },
  { to: '/quiz', label: 'Quiz', icon: IconCheck, end: false },
];

export function Shell() {
  return (
    <div className="app">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="header">
        <div className="kente" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="topbar">
          <NavLink to="/" className="brand" end>
            <Seal />
            <span>Velanu</span>
          </NavLink>
          <NavLink to="/grammar" className="top-link">
            Grammar
          </NavLink>
        </div>
      </header>
      <main className="main" id="content">
        <Outlet />
      </main>
      <nav className="tabbar" aria-label="Primary">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
            >
              <Icon />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
