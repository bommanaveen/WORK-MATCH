import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { verifyOTP, sendOTP } from '../api/auth';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import './pages.css';

export const OtpVerification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const emailParam = query.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await verifyOTP({ email, otp });
      setSuccess('Email verified successfully! Redirecting to Sign In...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.otp || err.response?.data?.detail || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      setError('Please enter an email address first.');
      return;
    }
    setError('');
    setResending(true);
    try {
      await sendOTP({ email, type: 'register' });
      setSuccess('A new 6-digit verification code has been sent to your email.');
    } catch (err: any) {
      setError('Failed to resend verification code. Please check your email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card glass-panel text-center">
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
          <ShieldCheck size={28} />
        </div>

        <h2 className="auth-title">Security Verification</h2>
        <p className="auth-subtitle">Enter the 6-digit OTP code sent to your registered email</p>

        {error && <div className="error-banner">{error}</div>}
        {success && <div className="success-banner mb-2">{success}</div>}

        <form onSubmit={handleVerify} className="auth-form mt-2">
          {!emailParam && (
            <div className="form-group text-left mb-2">
              <label>Email Address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}

          <div className="form-group text-left">
            <label>6-Digit Verification Code</label>
            <input
              type="text"
              maxLength={6}
              placeholder="e.g. 490721"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="otp-input"
              style={{ letterSpacing: '6px', fontSize: '1.4rem', fontWeight: 800, textAlign: 'center' }}
              required
            />
          </div>

          <button type="submit" className="btn btn-teal w-full mt-3" style={{ padding: '14px', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} disabled={loading}>
            {loading ? 'Verifying Code...' : 'Verify & Continue'}
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="mt-3" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
          <button type="button" className="link-button" onClick={handleResend} disabled={resending} style={{ color: '#008080', background: 'none', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
            {resending ? 'Sending Code...' : 'Resend Code'}
          </button>

          <Link to="/login" style={{ color: '#64748b', textDecoration: 'none', fontWeight: 600 }}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
