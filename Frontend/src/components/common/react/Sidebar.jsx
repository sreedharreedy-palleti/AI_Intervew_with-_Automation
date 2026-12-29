import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from "../../../hooks/useAuth";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Sparkles,
  ArrowLeft,
  LogOut,
  ShieldAlert,
  UserCheck,
  Download,
  FileBarChart,
} from 'lucide-react';
import Badge from './Badge';
import "../css/Sidebar.css";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    {
      to: '/admin/dashboard',
      label: 'Overview & Stats',
      icon: <LayoutDashboard size={18} />,
    },
    {
      to: '/admin/enrollments',
      label: 'Course Enrollments',
      icon: <UserCheck size={18} />,
    },
    {
      to: '/admin/courses',
      label: 'Courses & Rosters',
      icon: <BookOpen size={18} />,
    },
    {
      to: '/admin/users',
      label: 'Candidate Management',
      icon: <Users size={18} />,
    },
    {
      to: '/admin/reports',
      label: 'AI Evaluation Reports',
      icon: <FileBarChart size={18} />,
    },
    {
      to: '/admin/app-downloads',
      label: 'Windows App Downloads',
      icon: <Download size={18} />,
    },
  ];

  return (
    <aside
      className="sidebar-s1" 
    >
      

      {/* Brand Header (Fixed at Top) */}
      <div
        className="sidebar-s2" 
      >
        <div
          className="sidebar-s3" 
        >
          <Sparkles size={20} color="#ffffff" />
        </div>
        <div>
          <h2 className="sidebar-s4" >Admin Portal</h2>
          <div className="sidebar-s5" >
            <Badge variant="warning">Super Admin</Badge>
          </div>
        </div>
      </div>

      {/* Navigation List (Scrollable Area) */}
      <nav
        className="sidebar-scrollable-nav sidebar-s6"
       
      >
        <div
          className="sidebar-s7" 
        >
          Management
        </div>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: isActive ? '#ffffff' : 'var(--text-secondary)',
              background: isActive ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(139, 92, 246, 0.15))' : 'transparent',
              border: isActive ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
              transition: 'all var(--transition-fast)',
            })}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}

        <div
          className="sidebar-s8" 
        >
          Quick Links
        </div>

        <Link
          to="/courses"
          className="sidebar-s9" 
        >
          <ArrowLeft size={16} />
          <span>Candidate Catalog</span>
        </Link>
      </nav>

      {/* Footer User Info & Logout (Fixed at Bottom) */}
      <div
        className="sidebar-s10" 
      >
        <div className="sidebar-s11" >
          <div
            className="sidebar-s12" 
          >
            {user?.name ? user.name[0].toUpperCase() : 'A'}
          </div>
          <div className="sidebar-s13" >
            <p className="sidebar-s14" >
              {user?.name || 'Administrator'}
            </p>
            <p className="sidebar-s15" >
              {user?.email}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-secondary btn-sm btn-block sidebar-s16"
         
        >
          <LogOut size={15} />
          <span>Exit Admin Session</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
