import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from "../../../hooks/useAuth";
import { useToast } from "../../../hooks/useToast";
import AuthLayout from "../../../components/layout/react/AuthLayout";
import Input from "../../../components/common/react/Input";
import Button from "../../../components/common/react/Button";
import { Mail, Lock, LogIn, UserPlus } from 'lucide-react';
import "../css/UserLogin.css";

const UserLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { loginUser, loginAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/courses';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      let res;
      try {
        res = await loginUser(formData);
      } catch (userErr) {
        // If candidate login endpoint failed, fallback to admin login
        try {
          res = await loginAdmin(formData);
        } catch {
          throw userErr;
        }
      }

      // Check role returned from authentication
      const userRole = res?.user?.role;
      if (userRole === 'admin') {
        toast.success(`Welcome Administrator (${res.user?.name || res.user?.email})! Opening Admin Panel...`);
        navigate('/admin/dashboard', { replace: true });
      } else {
        toast.success(`Welcome back, ${res?.user?.name || 'Candidate'}!`);
        navigate(from === '/login' || from === '/admin/login' ? '/courses' : from, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your email and password.');
      toast.error(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign In"
      subtitle="Enter your email & password to access your portal"
      footerText="Don't have an account?"
      footerLinkText="Register here"
      footerLinkTo="/register"
    >
      <form onSubmit={handleSubmit}>
        {error && (
          <div
            className="user-login-s1" 
          >
            {error}
          </div>
        )}

        <Input
          id="email"
          label="Email Address"
          type="email"
          placeholder="name@example.com"
          value={formData.email}
          onChange={handleChange}
          required
          icon={<Mail size={16} />}
        />

        <div className="user-login-s2" >
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
            icon={<Lock size={16} />}
          />
          <div className="user-login-s3" >
            <Link
              to="/forgot-password"
              className="user-login-s4" 
              onMouseEnter={(e) => (e.target.style.color = 'var(--primary)')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--text-muted)')}
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          block
          size="lg"
          isLoading={isLoading}
          icon={<LogIn size={18} />}
        >
          Sign In
        </Button>

        <div
          className="user-login-s5" 
        >
          <div className="user-login-s6"  />
          <span>or</span>
          <div className="user-login-s6"  />
        </div>

        <Button
          type="button"
          variant="secondary"
          block
          size="lg"
          onClick={() => navigate('/register')}
          icon={<UserPlus size={18} />}
          className="user-login-s7" 
        >
          Register New Account
        </Button>
      </form>
    </AuthLayout>
  );
};

export default UserLogin;
