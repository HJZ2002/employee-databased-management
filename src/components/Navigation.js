import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Navigation.css';

function Navigation() {
  const navigate = useNavigate();

  return (
    <nav className="main-nav">
      <div className="nav-container">
        <div className="nav-brand">
          <h2 className="nav-title">Zacarias Employee DataBased System</h2>
        </div>
        
        <ul className="nav-menu">
          <li>
            <button 
              className="nav-link"
              onClick={() => navigate('/')}
            >
              Dashboard
            </button>
          </li>
          <li>
            <button 
              className="nav-link"
              onClick={() => navigate('/departments')}
            >
              Departments
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navigation;
