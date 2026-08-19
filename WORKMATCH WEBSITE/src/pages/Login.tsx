import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ArrowRight, Eye, EyeOff, Bot, Lock, Zap, HeartHandshake } from 'lucide-react';
import './pages.css';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const stateObj = location.state as { from?: string } | null;
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectUser = (userRole: string) => {
    if (stateObj?.from) {
      navigate(stateObj.from);
    } else if (userRole === 'worker') {
      navigate('/worker/dashboard');
    } else {
      navigate('/customer/dashboard');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      redirectUser(user.role);
    } catch (err: any) {
      const errData = err.response?.data;
      if (typeof errData === 'object' && errData !== null) {
        const firstKey = Object.keys(errData)[0];
        const msg = Array.isArray(errData[firstKey]) ? errData[firstKey][0] : errData[firstKey];
        setError(msg || 'Invalid email or password.');
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#f3f5f8', minHeight: '90vh', padding: '60px 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
        
        {/* ================================================================= */}
        {/* LEFT COLUMN: HERO HEADLINE & BRAND BENEFITS (EXACT MATCHING REFERENCE) */}
        {/* ================================================================= */}
        <div style={{ paddingRight: '20px' }}>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '3.2rem', fontWeight: 900, color: '#0f172a', lineHeight: 1.15, marginBottom: '28px' }}>
            Let's talk about how <span style={{ color: '#008080', background: 'linear-gradient(135deg, #008080 0%, #4f46e5 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>WorkMatch services can help</span> your business & home
          </h1>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '36px' }}>
            
            {/* Feature 1 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bot size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Verified skilled workers for every service</span>
            </div>

            {/* Feature 2 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Lock size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Enterprise-grade security & escrow payments</span>
            </div>

            {/* Feature 3 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Zap size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Real-time booking, bidding & direct chat</span>
            </div>

            {/* Feature 4 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <HeartHandshake size={20} />
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#334155' }}>Built together, dedicated 24/7 support</span>
            </div>

          </div>
        </div>

        {/* ================================================================= */}
        {/* RIGHT COLUMN: SLEEK WHITE FLOATING FORM CARD (MATCHING REFERENCE DESIGN) */}
        {/* ================================================================= */}
        <div style={{ background: '#ffffff', borderRadius: '28px', padding: '44px 40px', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' }}>
          
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>Log In to WorkMatch</h2>
          <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '24px' }}>Enter your email address and password to access your account</p>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '20px' }}>
              {error}
            </div>
          )}

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Field 1: Work Email */}
            <div>
              <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                Work email <span style={{ color: '#6366f1' }}>*</span>
              </label>
              <input
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px 18px',
                  fontSize: '0.92rem',
                  color: '#0f172a',
                  outline: 'none'
                }}
              />
            </div>

            {/* Field 2: Password with Show/Hide toggle */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '0.88rem', fontWeight: 700, color: '#334155', margin: 0 }}>
                  Password <span style={{ color: '#6366f1' }}>*</span>
                </label>
                <Link to="/forgot-password" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#008080', textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>

              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '14px 44px 14px 18px',
                    fontSize: '0.92rem',
                    color: '#0f172a',
                    outline: 'none'
                  }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* LARGE PURPLE/TEAL ROUNDED ACTION BUTTON (MATCHING REFERENCE "NEXT" BUTTON) */}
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
                <span>{loading ? 'Logging In...' : 'Log In to Account'}</span>
                <ArrowRight size={18} />
              </button>
            </div>

          </form>

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#64748b', marginTop: '28px', marginBottom: 0 }}>
            Don't have an account yet?{' '}
            <Link to="/register" style={{ color: '#008080', fontWeight: 800, textDecoration: 'none' }}>
              Create Account
            </Link>
          </p>

        </div>

      </div>
    </div>
  );
};
