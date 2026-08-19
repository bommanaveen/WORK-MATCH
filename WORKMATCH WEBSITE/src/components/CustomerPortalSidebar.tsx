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
  Briefcase, 
  Headphones
} from 'lucide-react';
import { useMyBookings } from '../hooks/useBookings';
import { useUnreadNotificationCount } from '../hooks/useNotifications';
import { useChatConversations } from '../hooks/useChat';

export const CustomerPortalSidebar: React.FC = () => {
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
    if (target === '/customer/dashboard') return path === '/customer/dashboard';
    return path.startsWith(target);
  };

  return (
    <aside style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', overflowY: 'auto', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', width: '240px', flexShrink: 0 }}>
      <div>
        <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#94a3b8', letterSpacing: '0.8px', textTransform: 'uppercase', padding: '0 12px 16px 12px', borderBottom: '1px solid #f1f5f9', marginBottom: '16px' }}>
          CUSTOMER PORTAL
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {/* Dashboard */}
          <Link 
            to="/customer/dashboard" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/dashboard') ? '#008080' : 'transparent', 
              color: isActive('/customer/dashboard') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/dashboard') ? 800 : 700, 
              fontSize: '0.9rem',
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/dashboard') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Grid size={18} color={isActive('/customer/dashboard') ? '#ffffff' : '#64748b'} />
            <span>Dashboard</span>
          </Link>

          {/* Find Workers */}
          <Link 
            to="/workers" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/workers') ? '#008080' : 'transparent', 
              color: isActive('/workers') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/workers') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/workers') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Search size={18} color={isActive('/workers') ? '#ffffff' : '#64748b'} />
            <span>Find Workers</span>
          </Link>

          {/* My Bookings */}
          <Link 
            to="/customer/bookings" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/bookings') ? '#008080' : 'transparent', 
              color: isActive('/customer/bookings') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/bookings') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/bookings') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Calendar size={18} color={isActive('/customer/bookings') ? '#ffffff' : '#64748b'} />
            <span>My Bookings</span>
            {activeBookings.length > 0 && (
              <span style={{ marginLeft: 'auto', background: isActive('/customer/bookings') ? 'rgba(255,255,255,0.2)' : '#dcfce7', color: isActive('/customer/bookings') ? '#ffffff' : '#166534', fontSize: '0.75rem', fontWeight: 900, padding: '2px 8px', borderRadius: '10px' }}>
                {activeBookings.length}
              </span>
            )}
          </Link>

          {/* My Jobs */}
          <Link 
            to="/customer/jobs" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/jobs') ? '#008080' : 'transparent', 
              color: isActive('/customer/jobs') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/jobs') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/jobs') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Briefcase size={18} color={isActive('/customer/jobs') ? '#ffffff' : '#64748b'} />
            <span>My Jobs</span>
          </Link>

          {/* Wallet */}
          <Link 
            to="/customer/wallet" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/wallet') ? '#008080' : 'transparent', 
              color: isActive('/customer/wallet') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/wallet') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/wallet') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Wallet size={18} color={isActive('/customer/wallet') ? '#ffffff' : '#64748b'} />
            <span>Wallet</span>
          </Link>

          {/* Messages */}
          <Link 
            to="/customer/chat" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/chat') ? '#008080' : 'transparent', 
              color: isActive('/customer/chat') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/chat') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/chat') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <MessageSquare size={18} color={isActive('/customer/chat') ? '#ffffff' : '#64748b'} />
            <span>Messages</span>
            {messagesCount > 0 && (
              <span style={{ marginLeft: 'auto', background: isActive('/customer/chat') ? 'rgba(255,255,255,0.2)' : '#e0f2fe', color: isActive('/customer/chat') ? '#ffffff' : '#0284c7', fontSize: '0.72rem', fontWeight: 900, width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {messagesCount}
              </span>
            )}
          </Link>

          {/* Notifications */}
          <Link 
            to="/customer/notifications" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/notifications') ? '#008080' : 'transparent', 
              color: isActive('/customer/notifications') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/notifications') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/notifications') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <Bell size={18} color={isActive('/customer/notifications') ? '#ffffff' : '#64748b'} />
            <span>Notifications</span>
            {notificationCount > 0 && (
              <span style={{ marginLeft: 'auto', background: isActive('/customer/notifications') ? 'rgba(255,255,255,0.2)' : '#e0f2fe', color: isActive('/customer/notifications') ? '#ffffff' : '#0284c7', fontSize: '0.72rem', fontWeight: 900, width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {notificationCount}
              </span>
            )}
          </Link>

          {/* Profile */}
          <Link 
            to="/customer/profile" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              padding: '12px 16px', 
              borderRadius: '12px', 
              background: isActive('/customer/profile') ? '#008080' : 'transparent', 
              color: isActive('/customer/profile') ? '#ffffff' : '#475569', 
              fontWeight: isActive('/customer/profile') ? 800 : 700, 
              fontSize: '0.9rem', 
              transition: 'all 0.15s ease',
              boxShadow: isActive('/customer/profile') ? '0 4px 12px rgba(0,128,128,0.2)' : 'none'
            }}
            className="sidebar-link-item"
          >
            <User size={18} color={isActive('/customer/profile') ? '#ffffff' : '#64748b'} />
            <span>Profile</span>
          </Link>
        </nav>
      </div>

      {/* Bottom Help Support Box */}
      <div style={{ marginTop: 'auto', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px 16px', textAlign: 'center' }}>
        <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
          <Headphones size={22} />
        </div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>Need Help?</h4>
        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0 0 14px 0', lineHeight: 1.4 }}>
          Our support team is here to help you round the clock.
        </p>
        <button 
          onClick={() => navigate('/contact')}
          style={{ width: '100%', padding: '10px', borderRadius: '10px', background: '#008080', color: '#ffffff', border: 'none', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer' }}
        >
          Contact Support
        </button>
      </div>
    </aside>
  );
};
