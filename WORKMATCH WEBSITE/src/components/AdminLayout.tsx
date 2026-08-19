import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useUnreadNotificationCount } from '../hooks/useNotifications';
import { 
  LayoutDashboard, 
  Users, 
  Wrench, 
  Briefcase, 
  Calendar, 
  CreditCard, 
  Star, 
  AlertOctagon, 
  Bell, 
  FileText, 
  Settings, 
  LogOut,
  UserCheck
} from 'lucide-react';
import './AdminLayout.css';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: unreadCount } = useUnreadNotificationCount();
  const notificationCount = typeof unreadCount === 'number' ? unreadCount : 0;

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-portal-wrapper">
      {/* Fixed Top Header */}
      <header className="admin-header">
        <div className="admin-brand">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 6L7.5 18L12 10L16.5 18L21 6" stroke="#0d9488" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="admin-brand-text">
            WorkMatch <span className="admin-badge">Admin</span>
          </span>
        </div>

        <div className="admin-header-right">
          <div className="admin-user-info">
            <span className="admin-user-role">Super Administrator</span>
            <span className="admin-user-name">{user?.name || user?.email}</span>
          </div>
          <div className="admin-avatar">
            {user?.name ? user.name[0].toUpperCase() : 'A'}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="admin-container">
        {/* Fixed Left Sidebar */}
        <aside className="admin-sidebar">
          <nav className="admin-nav">
            <Link to="/admin/dashboard" className={`admin-nav-item ${isActive('/admin/dashboard') ? 'active' : ''}`}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>

            <div className="admin-nav-section">Management</div>
            
            <Link to="/admin/customers" className={`admin-nav-item ${isActive('/admin/customers') ? 'active' : ''}`}>
              <Users size={18} />
              <span>Customers</span>
            </Link>
            
            <Link to="/admin/workers" className={`admin-nav-item ${isActive('/admin/workers') ? 'active' : ''}`}>
              <Wrench size={18} />
              <span>Workers</span>
            </Link>
            
            <Link to="/admin/kyc" className={`admin-nav-item ${isActive('/admin/kyc') ? 'active' : ''}`}>
              <UserCheck size={18} />
              <span>KYC Verification</span>
            </Link>

            <div className="admin-nav-section">Operations</div>

            <Link to="/admin/jobs" className={`admin-nav-item ${isActive('/admin/jobs') ? 'active' : ''}`}>
              <Briefcase size={18} />
              <span>Job Tenders</span>
            </Link>
            
            <Link to="/admin/bookings" className={`admin-nav-item ${isActive('/admin/bookings') ? 'active' : ''}`}>
              <Calendar size={18} />
              <span>Direct Bookings</span>
            </Link>
            
            <Link to="/admin/payments" className={`admin-nav-item ${isActive('/admin/payments') ? 'active' : ''}`}>
              <CreditCard size={18} />
              <span>Payments & Escrow</span>
            </Link>
            
            <Link to="/admin/reviews" className={`admin-nav-item ${isActive('/admin/reviews') ? 'active' : ''}`}>
              <Star size={18} />
              <span>Ratings & Reviews</span>
            </Link>

            <div className="admin-nav-section">System</div>

            <Link to="/admin/complaints" className={`admin-nav-item ${isActive('/admin/complaints') ? 'active' : ''}`}>
              <AlertOctagon size={18} />
              <span>Complaints</span>
            </Link>
            
            <Link to="/admin/notifications" className={`admin-nav-item ${isActive('/admin/notifications') ? 'active' : ''}`}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Bell size={18} />
                {notificationCount > 0 && <span className="admin-sidebar-badge">{notificationCount}</span>}
              </div>
              <span>Notifications</span>
            </Link>
            
            <Link to="/admin/logs" className={`admin-nav-item ${isActive('/admin/logs') ? 'active' : ''}`}>
              <FileText size={18} />
              <span>Activity Logs</span>
            </Link>
            
            <Link to="/admin/settings" className={`admin-nav-item ${isActive('/admin/settings') ? 'active' : ''}`}>
              <Settings size={18} />
              <span>Settings</span>
            </Link>
          </nav>

          <button className="admin-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </aside>

        {/* Scrollable Content Column */}
        <main className="admin-content-scroll">
          {children}
        </main>
      </div>
    </div>
  );
};
