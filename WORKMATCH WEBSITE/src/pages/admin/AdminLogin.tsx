import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { ShieldAlert, Lock, Mail, ArrowRight } from 'lucide-react';
import './AdminPages.css';

export const AdminLogin: React.FC = () => {
  const { login, logout, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authenticatedUser = await login(email, password);
      if (authenticatedUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        // Log out immediately if the role is not admin
        logout();
        setError('Access Denied: Only Administrator accounts are authorized to log in here.');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.detail || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-login-icon">
            <ShieldAlert size={36} color="#0d9488" />
          </div>
          <h1 className="admin-login-title">WorkMatch Control Panel</h1>
          <p className="admin-login-subtitle">Sign in to access system administrative services</p>
        </div>

        {error && (
          <div className="admin-login-error">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-input-group">
            <label className="admin-input-label">Administrator Email</label>
            <div className="admin-input-wrapper">
              <Mail className="admin-input-icon" size={16} />
              <input
                type="email"
                required
                className="admin-field"
                placeholder="admin@workmatch.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="admin-input-group">
            <label className="admin-input-label">Secret Security Key</label>
            <div className="admin-input-wrapper">
              <Lock className="admin-input-icon" size={16} />
              <input
                type="password"
                required
                className="admin-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="admin-login-btn-submit">
            {loading ? (
              <span className="admin-spinner" />
            ) : (
              <>
                <span>Access System</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="admin-login-footer">
          <span>Protected Area. Unauthorized entry attempts are logged.</span>
        </div>
      </div>
    </div>
  );
};
