import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';
import "../css/AuthLayout.css";

const AuthLayout = ({
  children,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkTo,
  isAdminFlow = false,
}) => {
  return (
    <div
      className="auth-layout-s1" 
    >
      {/* Top Floating Logo */}
      <Link
        to="/"
        className="auth-layout-s2" 
      >
        <div
          className="auth-layout-s3" style={{ background: isAdminFlow
              ? 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)'
              : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' }}
        >
          {isAdminFlow ? <ShieldCheck size={24} color="#fff" /> : <Sparkles size={24} color="#fff" />}
        </div>
        <span className="auth-layout-s4" >
          HirePulse <span className="gradient-text">{isAdminFlow ? 'Admin' : 'AI'}</span>
        </span>
      </Link>

      {/* Main Glass Card */}
      <div
        className="glass-panel animate-scale-up auth-layout-s5"
       
      >
        <div className="auth-layout-s6" >
          <h2 className="auth-layout-s7" >
            {title}
          </h2>
          {subtitle && (
            <p className="auth-layout-s8" >
              {subtitle}
            </p>
          )}
        </div>

        {children}

        {(footerText || footerLinkText) && (
          <div
            className="auth-layout-s9" 
          >
            {footerText}{' '}
            {footerLinkText && (
              <Link
                to={footerLinkTo}
                className="auth-layout-s10" 
              >
                {footerLinkText}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthLayout;
