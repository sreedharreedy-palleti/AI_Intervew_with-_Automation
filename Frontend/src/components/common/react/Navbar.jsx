import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from "../../../hooks/useAuth";
import {
  Sparkles,
  BookOpen,
  CheckCircle,
  LogOut,
  LogIn,
  User,
} from 'lucide-react';
import Badge from './Badge';
import "../css/Navbar.css";

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header
      className="navbar-s1" 
    >
      <div
        className="app-container navbar-s2"
       
      >
        {/* Brand Logo */}
        <Link
          to="/"
          className="navbar-s3" 
        >
          <div
            className="navbar-s4" 
          >
            <Sparkles size={20} color="#ffffff" />
          </div>
          <div>
            <span className="navbar-s5" >
              HirePulse <span className="gradient-text">AI</span>
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="navbar-s6" >
          <NavLink
            to="/courses"
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
              transition: 'color var(--transition-fast)',
            })}
          >
            <BookOpen size={16} />
            <span>Courses Catalog</span>
          </NavLink>

          {isAuthenticated && (
            <NavLink
              to="/my-enrollments"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                transition: 'color var(--transition-fast)',
              })}
            >
              <CheckCircle size={16} />
              <span>My Applications</span>
            </NavLink>
          )}
        </nav>

        {/* Right Session / Auth Controls */}
        <div className="navbar-s7" >
          {isAuthenticated ? (
            <>
              <div
                className="navbar-s8" 
              >
                <div
                  className="navbar-s9" style={{ background: isAdmin ? '#8b5cf6' : '#6366f1' }}
                >
                  {user?.name ? (() => {
                    const parts = user.name.trim().split(/\s+/).filter(Boolean);
                    if (parts.length === 0) return <User size={14} />;
                    if (parts.length === 1) return parts[0][0].toUpperCase();
                    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
                  })() : <User size={14} />}
                </div>
                <div className="navbar-s10" >
                  <span className="navbar-s11" >
                    {user?.name || user?.email}
                  </span>
                  <div className="navbar-s12" >
                    <Badge variant={isAdmin ? 'warning' : 'primary'}>
                      {isAdmin ? 'Admin' : 'Candidate'}
                    </Badge>
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm navbar-s13"
                title="Log Out"
               
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                <LogIn size={16} />
                <span>Sign In</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <span>Register</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
