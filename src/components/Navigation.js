import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Navigation.css';

function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    { label: 'Dashboard',   path: '/'           },
    { label: 'Departments', path: '/departments' },
  ];

  return (
    <nav className="main-nav">
      <div className="nav-container">

        <div className="nav-brand" onClick={() => navigate('/')}>
          <div className="nav-logo">Ze</div>
          <div className="nav-brand-text">
            <span className="nav-title">ZeHR</span>
            <span className="nav-tagline">Human Resources</span>
          </div>
        </div>

        <ul className="nav-menu">
          {links.map(({ label, path }) => (
            <li key={path}>
              <button
                className={`nav-link${location.pathname === path ? ' nav-link--active' : ''}`}
                onClick={() => navigate(path)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>

      </div>
    </nav>
  );
}

export default Navigation;
