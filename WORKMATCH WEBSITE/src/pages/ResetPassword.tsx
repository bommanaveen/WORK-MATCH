import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './pages.css';

export const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card glass-panel">
        <h2>Set New Password</h2>
        <form onSubmit={handleSubmit} className="auth-form mt-2">
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary w-full mt-2">Update Password</button>
        </form>
      </div>
    </div>
  );
};
