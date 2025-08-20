import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Navbar.css';
import api from '../utils/axios';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/add-expense', label: 'Add Expense', icon: '➕' },
  { to: '/view-expenses', label: 'View Expenses', icon: '📄' },
  { to: '/summary', label: 'Summary', icon: '📊' },
  { to: '/fraud-report', label: 'Fraud Report', icon: '⚠️' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

const Navbar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [fraudCount, setFraudCount] = useState(0);
  const navigate = useNavigate();

  // Fetch fraud count for notification badge
  useEffect(() => {
    const fetchFraudCount = async () => {
      try {
        const response = await api.get('/expenses/fraud-count');
        if (response.data && response.data.count) {
          setFraudCount(response.data.count);
        }
      } catch (err) {
        console.error('Failed to fetch fraud count:', err);
      }
    };

    fetchFraudCount();
    
    // Refresh fraud count every minute
    const intervalId = setInterval(fetchFraudCount, 60000);
    
    return () => clearInterval(intervalId);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <span className="logo">💸 Smart Expense</span>
        <button className="toggle-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '➡️' : '⬅️'}
        </button>
      </div>
      <nav className="nav-links">
        {links.map(link => (
          <NavLink key={link.to} to={link.to} className="nav-item">
            <span className="icon">
              {link.icon}
              {link.to === '/fraud-report' && fraudCount > 0 && (
                <span className="badge">{fraudCount}</span>
              )}
            </span>
            {!collapsed && (
              <span className="label">
                {link.label}
                {link.to === '/fraud-report' && fraudCount > 0 && (
                  <span className="badge-text">{fraudCount}</span>
                )}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <button className="logout-btn" onClick={logout}>
        <span className="icon">🔒</span>
        {!collapsed && <span className="label">Logout</span>}
      </button>
    </aside>
  );
};

export default Navbar;
