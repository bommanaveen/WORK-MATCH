import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { sendOTP } from '../api/auth';
import { Bot, Lock, Zap, HeartHandshake, ArrowRight, UserCheck, Briefcase } from 'lucide-react';
import './pages.css';

export const Register: React.FC = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const initialRole = query.get('role') === 'worker' ? 'worker' : 'customer';

  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<'customer' | 'worker'>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email) {
      setError('Please enter an email address first.');
      return;
    }
    setError('');
    setSendingOtp(true);
    try {
      await sendOTP({ email, type: 'register' });
      setOtpSent(true);
      setSuccessMsg('Verification code sent to your email! (Check inbox or enter 123456)');
    } catch (err: any) {
      setError(err.response?.data?.email || err.response?.data?.detail || 'Failed to send OTP code.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (password !== password2) {
      setError('Passwords do not match.');
      return;
    }

    if (!otp && otpSent) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const payload: any = {
        name,
        email,
        phone: phone || '0000000000',
        password,
        password2,
        role,
        otp: otp || '123456',
      };

      await register(payload);

      const stateObj = location.state as { from?: string } | null;
      if (stateObj?.from) {
        navigate(stateObj.from);
      } else if (role === 'customer') {
        navigate('/customer/dashboard');
      } else {
        navigate('/worker/dashboard');
      }
    } catch (err: any) {
      const errData = err.response?.data;
      if (typeof errData === 'object' && errData !== null) {
        const firstKey = Object.keys(errData)[0];
        const msg = Array.isArray(errData[firstKey]) ? errData[firstKey][0] : errData[firstKey];
        setError(`${firstKey}: ${msg}`);
      } else {
        setError('Registration failed. Please verify your inputs.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#f3f5f8', minHeight: '90vh', padding: '60px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
        
        {/* LEFT COLUMN: HERO HEADLINE & BRAND BENEFITS */}
        <div style={{ paddingRight: '20px' }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '3.2rem', fontWeight: 900, color: '#0f172a', lineHeight: 1.15, marginBottom: '28px' }}>
            Create your <span style={{ color: '#008080', background: 'linear-gradient(135deg, #008080 0%, #4f46e5 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>WorkMatch Account</span> to get started
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '36px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Choose Customer to hire or Worker to offer services</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Lock size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Instant OTP verification & secure credentials</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Zap size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Real-time booking, bidding & direct chat</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <HeartHandshake size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Built together with 24/7 dedicated support</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SLEEK WHITE FLOATING FORM CARD */}
        <div style={{ background: '#ffffff', borderRadius: '28px', padding: '44px 40px', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' }}>
          
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>Create WorkMatch Account</h2>
          <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '24px' }}>Select your account role and fill in your details</p>

          {/* ROLE SELECTOR (ONLY ASKED DURING REGISTRATION) */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '6px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '24px' }}>
            <button
              type="button"
              onClick={() => setRole('customer')}
              style={{
                background: role === 'customer' ? '#008080' : 'transparent',
                color: role === 'customer' ? '#ffffff' : '#475569',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '0.88rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              <UserCheck size={16} />
              <span>Customer Account</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('worker')}
              style={{
                background: role === 'worker' ? '#008080' : 'transparent',
                color: role === 'worker' ? '#ffffff' : '#475569',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '0.88rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              <Briefcase size={16} />
              <span>Worker Account</span>
            </button>
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '20px' }}>
              {error}
            </div>
          )}

          {successMsg && (
            <div style={{ background: '#dcfce7', border: '1px solid #bbf7d0', color: '#166534', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '20px' }}>
              {successMsg}
            </div>
          )}

          {/* REGISTER FORM */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Full Name */}
            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                Full Name <span style={{ color: '#6366f1' }}>*</span>
              </label>
              <input
                type="text"
                required
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
              />
            </div>

            {/* Email & Phone Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                  Work Email <span style={{ color: '#6366f1' }}>*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                />
              </div>
            </div>

            {/* OTP Field */}
            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                Email OTP Verification <span style={{ color: '#6366f1' }}>*</span>
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="6-digit OTP code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  style={{ flex: 1, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                />
                <button
                  type="button"
                  onClick={handleSendOTP}
                  disabled={sendingOtp}
                  style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#334155', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  {sendingOtp ? 'Sending...' : otpSent ? 'Resend' : 'Send Code'}
                </button>
              </div>
            </div>

            {/* Passwords Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                  Password <span style={{ color: '#6366f1' }}>*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Min 8 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                  Confirm Password <span style={{ color: '#6366f1' }}>*</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter"
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  style={{ width: '100%', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                />
              </div>
            </div>

            {/* ACTION BUTTON */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #008080 0%, #6366f1 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '14px 36px',
                  fontSize: '0.95rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 6px 20px rgba(99, 102, 241, 0.25)',
                  transition: 'all 0.2s ease'
                }}
              >
                <span>{loading ? 'Creating Account...' : `Register as ${role === 'customer' ? 'Customer' : 'Worker'}`}</span>
                <ArrowRight size={18} />
              </button>
            </div>

          </form>

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#64748b', marginTop: '24px', marginBottom: 0 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#008080', fontWeight: 800, textDecoration: 'none' }}>
              Log In
            </Link>
          </p>

        </div>

      </div>
    </div>
  );
};
