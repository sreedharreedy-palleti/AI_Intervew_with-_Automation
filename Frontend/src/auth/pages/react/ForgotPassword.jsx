import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from "../../../api/authApi";
import { useToast } from "../../../hooks/useToast";
import AuthLayout from "../../../components/layout/react/AuthLayout";
import Input from "../../../components/common/react/Input";
import Button from "../../../components/common/react/Button";
import { Mail, KeyRound, Lock, ArrowRight, CheckCircle2, RotateCw } from 'lucide-react';
import "../css/ForgotPassword.css";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [error, setError] = useState('');

  const toast = useToast();
  const navigate = useNavigate();

  // Countdown timer for Resend OTP button
  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  // Step 1: Send recovery OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError('');

    try {
      const res = await authApi.forgotPasswordSendOtp(email);
      if (res.otp) {
        setOtp(res.otp);
        toast.success(`Recovery Code: ${res.otp}`, { duration: 8000 });
      } else {
        toast.success(res.message || 'Password reset OTP dispatched.');
      }
      setResendCountdown(30);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to send recovery OTP.');
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  // Re-send recovery OTP
  const handleResendOtp = async () => {
    if (!email || isResending) return;
    setIsResending(true);
    setError('');

    try {
      const res = await authApi.forgotPasswordSendOtp(email);
      if (res.otp) {
        setOtp(res.otp);
        toast.success(`New Recovery Code: ${res.otp}`, { duration: 8000 });
      } else {
        toast.success(res.message || 'New reset OTP dispatched.');
      }
      setResendCountdown(30);
    } catch (err) {
      setError(err.message || 'Failed to send recovery OTP.');
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setIsResending(false);
    }
  };

  // Step 2: Verify recovery OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError('Please provide a valid 6-digit code.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await authApi.forgotPasswordVerifyOtp(email, otp);
      toast.success(res.message || 'OTP verified! Now choose a new password.');
      setStep(3);
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP code.');
      toast.error(err.message || 'OTP verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Update password
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await authApi.forgotPasswordReset(email, newPassword);
      toast.success(res.message || 'Password updated successfully!');
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Failed to update password.');
      toast.error(err.message || 'Password update failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle={
        step === 1
          ? 'Step 1/3: Enter account email for reset code'
          : step === 2
          ? 'Step 2/3: Enter the 6-digit code sent to your email'
          : 'Step 3/3: Choose your new password'
      }
      footerText="Remembered your password?"
      footerLinkText="Back to Login"
      footerLinkTo="/login"
    >
      {/* Progress Dots */}
      <div
        className="forgot-password-s1" 
      >
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className="forgot-password-s2" style={{ width: s === step ? '28px' : '10px', background: s <= step ? 'var(--primary)' : 'var(--border-subtle)' }}
          />
        ))}
      </div>

      {error && (
        <div
          className="forgot-password-s3" 
        >
          {error}
        </div>
      )}

      {/* STEP 1: Send OTP */}
      {step === 1 && (
        <form onSubmit={handleSendOtp}>
          <Input
            id="email"
            label="Account Email"
            type="email"
            placeholder="candidate@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            required
            icon={<Mail size={16} />}
          />

          <Button
            type="submit"
            variant="primary"
            block
            size="lg"
            isLoading={isLoading}
            icon={<ArrowRight size={18} />}
          >
            Send Reset Code
          </Button>
        </form>
      )}

      {/* STEP 2: Verify OTP */}
      {step === 2 && (
        <form onSubmit={handleVerifyOtp}>
          <div
            className="forgot-password-s4" 
          >
            <div>Reset code sent to <strong>{email}</strong></div>
            {otp && (
              <div className="forgot-password-s5" >
                🔑 Recovery Code: <span className="forgot-password-s6" >{otp}</span>
              </div>
            )}
          </div>

          <Input
            id="otp"
            label="6-Digit Reset Code"
            type="text"
            placeholder="123456"
            maxLength={6}
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value.replace(/\D/g, ''));
              if (error) setError('');
            }}
            required
            icon={<KeyRound size={16} />}
          />

          <div className="forgot-password-s7" >
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep(1)}
              disabled={isLoading || isResending}
            >
              Back
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleResendOtp}
              isLoading={isResending}
              disabled={resendCountdown > 0}
              icon={<RotateCw size={15} />}
              className="forgot-password-s8" 
            >
              {resendCountdown > 0 ? `Send OTP (${resendCountdown}s)` : 'Send OTP'}
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="forgot-password-s9" 
              isLoading={isLoading}
              icon={<CheckCircle2 size={18} />}
            >
              Verify Code
            </Button>
          </div>

          <div className="forgot-password-s10" >
            Didn't receive reset code?{' '}
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isResending || resendCountdown > 0}
              className="forgot-password-s11" style={{ color: resendCountdown > 0 ? 'var(--text-muted)' : 'var(--primary)', cursor: resendCountdown > 0 ? 'not-allowed' : 'pointer' }}
            >
              {isResending ? 'Sending...' : resendCountdown > 0 ? `Resend in ${resendCountdown}s` : 'Send OTP again'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Reset Password */}
      {step === 3 && (
        <form onSubmit={handleUpdatePassword}>
          <Input
            id="newPassword"
            label="New Password"
            type="password"
            placeholder="Minimum 6 characters"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (error) setError('');
            }}
            required
            icon={<Lock size={16} />}
          />

          <Button
            type="submit"
            variant="primary"
            block
            size="lg"
            isLoading={isLoading}
            icon={<CheckCircle2 size={18} />}
          >
            Save New Password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
