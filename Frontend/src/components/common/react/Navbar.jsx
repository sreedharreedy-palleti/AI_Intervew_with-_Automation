import React, { useState } from 'react';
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
import Modal from './Modal';
import Button from './Button';
import "../css/Navbar.css";

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();

  const getInitials = (name) => {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };
  const initials = getInitials(user?.name);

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
              <button
                type="button"
                className="navbar-s8 navbar-avatar-btn"
                title={user?.name || user?.email || 'Candidate Profile'}
                onClick={() => setIsProfileOpen(true)}
              >
                <div
                  className="navbar-s9" style={{ background: isAdmin ? '#8b5cf6' : '#6366f1' }}
                >
                  {initials || <User size={14} />}
                </div>
              </button>

              <Modal
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                title={isAdmin ? 'Admin Profile' : 'Candidate Profile'}
                maxWidth="420px"
              >
                <div className="profile-modal-card">
                  <div className="profile-modal-avatar">
                    {initials || <User size={24} />}
                  </div>
                  <div className="profile-modal-name">{user?.name || 'Candidate'}</div>
                  <div className="profile-modal-email">{user?.email || ''}</div>
                  <Badge variant={isAdmin ? 'warning' : 'primary'}>
                    {isAdmin ? 'Admin' : 'Candidate'}
                  </Badge>
                  <div className="profile-modal-actions">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setIsProfileOpen(false);
                        navigate(isAdmin ? '/admin' : '/my-enrollments');
                      }}
                    >
                      {isAdmin ? 'Admin Dashboard' : 'My Applications'}
                    </Button>
                    <Button
                      variant="primary"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </Modal>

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
