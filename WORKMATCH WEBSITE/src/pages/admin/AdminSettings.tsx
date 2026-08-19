import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useAuth } from '../../auth/AuthContext';
import { Loader } from '../../components/Loader';
import { Settings, ShieldCheck, Key } from 'lucide-react';
import api from '../../api/api';
import './AdminPages.css';

export const AdminSettings: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileSuccess(false);
    setProfileError('');

    try {
      await updateUserProfile({ name, email });
      setProfileSuccess(true);
    } catch (err: any) {
      setProfileError('Failed to update administrator profile details.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwLoading(true);
    setPwSuccess(false);
    setPwError('');

    if (newPassword !== confirmPassword) {
      setPwError('New password entries do not match.');
      setPwLoading(false);
      return;
    }

    try {
      await api.post('/auth/change-password/', {
        old_password: oldPassword,
        new_password: newPassword
      });
      setPwSuccess(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwError(err.response?.data?.error || 'Password update failed. Verify current password.');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Control Panel Settings
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Manage administrator profile details, access keys, and security credentials.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Profile Card */}
        <div className="admin-widget">
          <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
            <h3 className="admin-widget-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={18} color="#0d9488" />
              <span>Administrator Profile</span>
            </h3>
          </div>

          {profileSuccess && (
            <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '12px', borderRadius: '10px', fontSize: '0.82rem', fontWeight: 700, marginBottom: '16px' }}>
              Profile details updated successfully!
            </div>
          )}

          {profileError && (
            <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', padding: '12px', borderRadius: '10px', fontSize: '0.82rem', fontWeight: 700, marginBottom: '16px' }}>
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSave} className="admin-settings-form">
            <div className="admin-input-group">
              <label className="admin-input-label">Full Name</label>
              <input 
                type="text" 
                required 
                className="admin-settings-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="admin-input-group">
              <label className="admin-input-label">Email Address</label>
              <input 
                type="email" 
                required 
                className="admin-settings-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" disabled={profileLoading} className="admin-settings-btn">
              {profileLoading ? 'Updating...' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        {/* Security Password Card */}
        <div className="admin-widget">
          <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
            <h3 className="admin-widget-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={18} color="#0d9488" />
              <span>Access & Security</span>
            </h3>
          </div>

          {pwSuccess && (
            <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '12px', borderRadius: '10px', fontSize: '0.82rem', fontWeight: 700, marginBottom: '16px' }}>
              Security password changed successfully!
            </div>
          )}

          {pwError && (
            <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', padding: '12px', borderRadius: '10px', fontSize: '0.82rem', fontWeight: 700, marginBottom: '16px' }}>
              {pwError}
            </div>
          )}

          <form onSubmit={handlePasswordSave} className="admin-settings-form">
            <div className="admin-input-group">
              <label className="admin-input-label">Current Security Key</label>
              <input 
                type="password" 
                required 
                className="admin-settings-field"
                placeholder="••••••••"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
              />
            </div>

            <div className="admin-input-group">
              <label className="admin-input-label">New Security Key</label>
              <input 
                type="password" 
                required 
                className="admin-settings-field"
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="admin-input-group">
              <label className="admin-input-label">Confirm New Security Key</label>
              <input 
                type="password" 
                required 
                className="admin-settings-field"
                placeholder="Re-enter new key"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" disabled={pwLoading} className="admin-settings-btn">
              {pwLoading ? 'Changing...' : 'Update Password Key'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
};
