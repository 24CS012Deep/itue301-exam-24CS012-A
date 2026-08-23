import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Dumbbell, Calendar, LayoutDashboard, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Navbar — clean top bar with logo, nav links, and user pill.
 */
export const Navbar = () => {
  const { member, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = member?.name
    ? member.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'FZ';

  return (
    <header className="navbar">
      <div className="navbar-inner">

        {/* Brand */}
        <NavLink to={isAuthenticated ? '/classes' : '/'} className="nav-brand" id="nav-brand-logo">
          <div className="nav-logo">
            <Dumbbell size={17} color="#fff" strokeWidth={2.5} />
          </div>
          <span className="nav-wordmark">
            FitZone <span>Pro</span>
          </span>
        </NavLink>

        {/* Center nav links — only when logged in */}
        {isAuthenticated && (
          <nav>
            <ul className="nav-links">
              <li>
                <NavLink
                  to="/classes"
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                  id="nav-link-classes"
                >
                  <Dumbbell size={14} />
                  Classes
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/my-bookings"
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                  id="nav-link-my-bookings"
                >
                  <Calendar size={14} />
                  My Bookings
                </NavLink>
              </li>
              {role === 'admin' && (
                <li>
                  <NavLink
                    to="/admin"
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                    id="nav-link-admin"
                  >
                    <LayoutDashboard size={14} />
                    Admin
                  </NavLink>
                </li>
              )}
            </ul>
          </nav>
        )}

        {/* Right section */}
        <div className="nav-right">
          {isAuthenticated && member ? (
            <>
              <div className="nav-user-pill" id="nav-user-badge">
                <div className="nav-avatar-initials">{initials}</div>
                <span className="nav-name">{member.name.split(' ')[0]}</span>
                <span className={`badge nav-tier badge-${member.membershipType || 'basic'}`}>
                  {member.membershipType || 'basic'}
                </span>
              </div>

              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleLogout}
                id="nav-logout-btn"
                title="Sign out"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <NavLink to="/" className="btn btn-primary" id="nav-login-cta">
              <LogIn size={14} />
              Sign in
            </NavLink>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;
