import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { 
  Briefcase, 
  Calendar, 
  Wallet, 
  MessageSquare, 
  LogOut, 
  Grid,
  FileCheck,
  User as UserIcon,
  ChevronDown,
  Bell
} from 'lucide-react';
import { useUnreadNotificationCount } from '../hooks/useNotifications';
import './Header.css';

export const Header: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: unreadNotificationsCount } = useUnreadNotificationCount();
  const notificationCount = typeof unreadNotificationsCount === 'number' ? unreadNotificationsCount : 0;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Hyderabad, India');
  const [isOnline, setIsOnline] = useState(true);

  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown and mobile menu on route changes
  React.useEffect(() => {
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close profile dropdown when clicking outside of it
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  React.useEffect(() => {
    const handleStatusChange = () => {
      const stored = localStorage.getItem('worker_online_status');
      setIsOnline(stored !== 'offline');
    };
    window.addEventListener('worker-online-status-changed', handleStatusChange);
    handleStatusChange();
    return () => {
      window.removeEventListener('worker-online-status-changed', handleStatusChange);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  // Strict URL/Portal Mode Detection
  const isWorkerPortal = location.pathname === '/worker' || location.pathname.startsWith('/worker/');
  const isCustomerPortal = location.pathname === '/customer' || location.pathname.startsWith('/customer/');

  const userDisplayName = user?.name || user?.full_name || user?.first_name || (user?.email ? user.email.split('@')[0] : 'User');

  return (
    <header className={`site-header ${isWorkerPortal ? 'worker-mode-header' : isCustomerPortal ? 'customer-mode-header' : ''}`}>
      <div className="container header-inner">
        {/* BRAND LOGO */}
        <Link to={isWorkerPortal ? '/worker/dashboard' : isCustomerPortal ? '/customer/dashboard' : '/'} className="brand-logo" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 6L7.5 18L12 10L16.5 18L21 6" stroke="#009087" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: 1.15 }}>
            <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', display: 'flex', gap: '2px', letterSpacing: '-0.5px' }}>
              Work<span style={{ color: '#009087' }}>Match</span>
            </span>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#009087', letterSpacing: '0.1px' }}>
              Right Worker. Right Job.
            </span>
          </div>
        </Link>

        {/* NAVIGATION MENU (SINGLE HORIZONTAL LINE) */}
        <nav className={`nav-menu ${mobileMenuOpen ? 'open' : ''}`}>
          {isWorkerPortal || isCustomerPortal ? (
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: '#475569',
                textDecoration: 'none',
                fontSize: '0.82rem',
                fontWeight: 800,
                padding: '8px 16px',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                transition: 'all 0.15s ease'
              }}
            >
              <span>← Back to Public Website</span>
            </Link>
          ) : (
            /* PUBLIC WEBSITE HEADER MENU */
            <>
              <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                Home
              </Link>
              <Link to="/workers" className={`nav-item ${isActive('/workers') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                Find Workers
              </Link>
              <Link to="/jobs" className={`nav-item ${isActive('/jobs') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                Find Jobs
              </Link>
              <Link to="/categories" className={`nav-item ${isActive('/categories') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                Categories
              </Link>
              <Link to="/how-it-works" className={`nav-item ${isActive('/how-it-works') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                How It Works
              </Link>
              <Link to="/about" className={`nav-item ${isActive('/about') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                About
              </Link>
              <Link to="/contact" className={`nav-item ${isActive('/contact') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                Contact
              </Link>
            </>
          )}
        </nav>

        {/* RIGHT SIDE ACTIONS */}
        <div className="header-right">
          {/* Location Selector */}
          <div className="location-pill">
            <span className="loc-icon">📍</span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="location-select"
            >
              <option value="Hyderabad, India">Hyderabad, India</option>
              <option value="Bangalore, India">Bangalore, India</option>
              <option value="Mumbai, India">Mumbai, India</option>
              <option value="Delhi NCR, India">Delhi NCR, India</option>
            </select>
          </div>

          {/* Online Toggle Badge on Worker Portal */}
          {isWorkerPortal && (
            <button 
              onClick={() => {
                const newStatus = !isOnline;
                localStorage.setItem('worker_online_status', newStatus ? 'online' : 'offline');
                window.dispatchEvent(new Event('worker-online-status-changed'));
              }}
              style={{
                background: isOnline ? '#dcfce7' : '#f1f5f9',
                color: isOnline ? '#166534' : '#64748b',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.82rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: isOnline ? '#22c55e' : '#94a3b8' }}></span>
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </button>
          )}

          {/* Notification Bell Button in Customer/Worker Portal */}
          {user && (
            <Link 
              to={role === 'worker' ? "/worker/notifications" : "/customer/notifications"}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                color: '#334155',
                textDecoration: 'none'
              }}
              title="Notifications"
            >
              <Bell size={18} />
              {notificationCount > 0 && (
                <span 
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    background: '#ef4444',
                    color: '#ffffff',
                    fontSize: '0.68rem',
                    fontWeight: 900,
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid #ffffff'
                  }}
                >
                  {notificationCount}
                </span>
              )}
            </Link>
          )}

          {/* USER PROFILE DROPDOWN */}
          {user ? (
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '30px',
                  padding: '4px 12px 4px 4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <img
                  src={user?.profile_photo || user?.profile_image || `https://api.dicebear.com/7.x/initials/svg?seed=${userDisplayName}&backgroundColor=008087&textColor=ffffff`}
                  alt="Profile"
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #009087' }}
                />
                <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>
                  {userDisplayName}
                </span>
                <ChevronDown size={15} color="#64748b" />
              </button>

              {/* DROPDOWN MENU */}
              {profileDropdownOpen && (
                <div 
                  style={{ 
                    position: 'absolute', 
                    top: '48px', 
                    right: 0, 
                    width: '230px', 
                    background: '#ffffff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '16px', 
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)', 
                    zIndex: 200, 
                    padding: '12px 0',
                    overflow: 'hidden'
                  }}
                >
                  <div style={{ padding: '8px 16px 12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#008080', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {role === 'worker' ? 'Worker Account' : 'Customer Account'}
                    </span>
                    <h5 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0f172a', margin: '2px 0 0 0' }}>{userDisplayName}</h5>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', wordBreak: 'break-all' }}>{user.email}</span>
                  </div>

                  <div style={{ padding: '6px 0' }}>
                    <Link
                      to={role === 'worker' ? '/worker/profile' : '/customer/profile'}
                      onClick={() => setProfileDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 700, color: '#334155', textDecoration: 'none' }}
                    >
                      <UserIcon size={16} color="#0284c7" />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to={role === 'worker' ? '/worker/earnings' : '/customer/wallet'}
                      onClick={() => setProfileDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 700, color: '#334155', textDecoration: 'none' }}
                    >
                      <Wallet size={16} color="#16a34a" />
                      <span>My Wallet</span>
                    </Link>

                    <Link
                      to={role === 'worker' ? '/worker/chat' : '/customer/chat'}
                      onClick={() => setProfileDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 700, color: '#334155', textDecoration: 'none' }}
                    >
                      <MessageSquare size={16} color="#9333ea" />
                      <span>Messages & Chat</span>
                    </Link>

                    <Link
                      to="/"
                      onClick={() => setProfileDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 700, color: '#334155', textDecoration: 'none' }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#008087" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                        <polyline points="9 22 9 12 15 12 15 22"/>
                      </svg>
                      <span>Public Homepage</span>
                    </Link>
                  </div>

                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '6px', marginTop: '2px' }}>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 16px',
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        color: '#dc2626',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <LogOut size={16} />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Public Pages when NOT logged in */
            <div className="auth-group">
              <Link to="/login" className="btn btn-outline btn-login">
                Login
              </Link>
              <Link to="/register" className="btn btn-teal btn-signup">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            className="mobile-hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
};
