import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Grid,
  Search, 
  Calendar, 
  Wallet, 
  MessageSquare, 
  Bell,
  User,
  FileText, 
  Headphones
} from 'lucide-react';
import { useMyBookings } from '../hooks/useBookings';
import { useUnreadNotificationCount } from '../hooks/useNotifications';
import { useChatConversations } from '../hooks/useChat';

export const WorkerPortalSidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  const { data: bookingsData } = useMyBookings();
  const { data: unreadNotificationsCount } = useUnreadNotificationCount();
  const { data: conversationsData } = useChatConversations();

  const rawBookings = Array.isArray(bookingsData) ? bookingsData : (bookingsData as any)?.results || [];
  const activeBookings = rawBookings.filter((b: any) => b.status === 'upcoming' || b.status === 'in_progress' || b.status === 'confirmed');

  const messagesCount = Array.isArray(conversationsData) ? conversationsData.length : 0;
  const notificationCount = typeof unreadNotificationsCount === 'number' ? unreadNotificationsCount : 0;

  const isActive = (target: string) => {
    if (target === '/worker/dashboard') return path === '/worker/dashboard';
    return path.startsWith(target);
  };

  return (
    <aside style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', overflowY: 'auto', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', width: '240px', flexShrink: 0 }}>
      <div>
        <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#94a3b8', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 12px 16px 12px', borderBottom: '1px solid #f1f5f9', marginBottom: '16px' }}>
          WORKER PORTAL
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {/* Dashboard */}
          <Link 
            to="/worker/dashboard" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/dashboard') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/dashboard') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/dashboard') ? 800 : 700, 
              fontSize: '0.9rem',
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/dashboard') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Grid size={18} color={isActive('/worker/dashboard') ? '#ffffff' : '#64748b'} />
            <span>Dashboard</span>
          </Link>

          {/* Browse Jobs */}
          <Link 
            to="/worker/jobs" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/jobs') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/jobs') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/jobs') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/jobs') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Search size={18} color={isActive('/worker/jobs') ? '#ffffff' : '#64748b'} />
            <span>Browse Jobs</span>
          </Link>

          {/* My Bookings */}
          <Link 
            to="/worker/bookings" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/bookings') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/bookings') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/bookings') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/bookings') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Calendar size={18} color={isActive('/worker/bookings') ? '#ffffff' : '#64748b'} />
            <span>Assigned Orders</span>
            {activeBookings.length > 0 && (
              <span style={{ marginLeft: 'auto', background: isActive('/worker/bookings') ? 'rgba(255,255,255,0.2)' : '#dcfce7', color: isActive('/worker/bookings') ? '#ffffff' : '#166534', fontSize: '0.75rem', fontWeight: 900, padding: '2px 8px', borderRadius: '10px' }}>
                {activeBookings.length}
              </span>
            )}
          </Link>

          {/* Earnings */}
          <Link 
            to="/worker/earnings" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/earnings') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/earnings') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/earnings') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/earnings') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Wallet size={18} color={isActive('/worker/earnings') ? '#ffffff' : '#64748b'} />
            <span>Earnings & Payouts</span>
          </Link>

          {/* Messages */}
          <Link 
            to="/worker/chat" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/chat') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/chat') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/chat') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/chat') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <MessageSquare size={18} color={isActive('/worker/chat') ? '#ffffff' : '#64748b'} />
            <span>Messages</span>
            {messagesCount > 0 && (
              <span style={{ marginLeft: 'auto', background: isActive('/worker/chat') ? 'rgba(255,255,255,0.2)' : '#e0f2fe', color: isActive('/worker/chat') ? '#ffffff' : '#0284c7', fontSize: '0.72rem', fontWeight: 900, width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {messagesCount}
              </span>
            )}
          </Link>

          {/* Notifications */}
          <Link 
            to="/worker/notifications" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/notifications') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/notifications') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/notifications') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/notifications') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Bell size={18} color={isActive('/worker/notifications') ? '#ffffff' : '#64748b'} />
            <span>Notifications</span>
            {notificationCount > 0 && (
              <span style={{ marginLeft: 'auto', background: isActive('/worker/notifications') ? 'rgba(255,255,255,0.2)' : '#e0f2fe', color: isActive('/worker/notifications') ? '#ffffff' : '#0284c7', fontSize: '0.72rem', fontWeight: 900, width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {notificationCount}
              </span>
            )}
          </Link>

          {/* KYC / Documents */}
          <Link 
            to="/worker/kyc" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/kyc') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/kyc') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/kyc') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/kyc') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <FileText size={18} color={isActive('/worker/kyc') ? '#ffffff' : '#64748b'} />
            <span>KYC & Documents</span>
          </Link>

          {/* Profile */}
          <Link 
            to="/worker/profile" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/worker/profile') ? '#0d9488' : 'transparent', 
              color: isActive('/worker/profile') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/worker/profile') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/worker/profile') ? '0 4px 12px rgba(13,148,136,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <User size={18} color={isActive('/worker/profile') ? '#ffffff' : '#64748b'} />
            <span>Profile</span>
          </Link>
        </nav>
      </div>

      {/* Bottom Help Support Box */}
      <div style={{ marginTop: 'auto', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px 16px', textAlign: 'center' }}>
        <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#f0fdfa', color: '#0d9488', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
          <Headphones size={22} />
        </div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>Need Help?</h4>
        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0 0 14px 0', lineHeight: 1.4 }}>
          Our support team is here to help you round the clock.
        </p>
        <button 
          onClick={() => navigate('/contact')}
          style={{ width: '100%', padding: '10px', borderRadius: '10px', background: '#0d9488', color: '#ffffff', border: 'none', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}
        >
          Contact Support
        </button>
      </div>
    </aside>
  );
};
