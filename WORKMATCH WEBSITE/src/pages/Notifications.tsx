import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../hooks/useNotifications';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { Bell, CheckCheck, Briefcase, Calendar, Info, Clock } from 'lucide-react';
import './pages.css';

export const Notifications: React.FC = () => {
  const location = useLocation();
  const { data: notificationsData, isLoading } = useNotifications();
  const { mutateAsync: markRead } = useMarkNotificationRead();
  const { mutateAsync: markAllRead, isPending: markingAll } = useMarkAllNotificationsRead();

  const notificationsList = Array.isArray(notificationsData) ? notificationsData : [];

  const handleMarkSingle = async (id: number) => {
    try {
      await markRead(id);
    } catch (e) {}
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
    } catch (e) {}
  };

  if (isLoading) return <Loader />;

  const isWorker = location.pathname.startsWith('/worker');

  return (
    <PortalLayout role={isWorker ? 'worker' : 'customer'}>
      <Link 
            to={location.pathname.startsWith('/worker/') ? "/worker/dashboard" : "/customer/dashboard"} 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px', 
              color: '#64748b', 
              textDecoration: 'none', 
              fontSize: '0.85rem', 
              fontWeight: 700,
              padding: '8px 16px',
              borderRadius: '10px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              width: 'fit-content',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
              transition: 'all 0.15s ease'
            }}
            className="back-btn-hover"
          >
            <span>← Back to Dashboard</span>
          </Link>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bell size={28} color="#008080" />
                Notifications
              </h1>
              <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
                {location.pathname.startsWith('/worker/') 
                  ? 'Stay updated on customer bookings, bids, and wallet earnings.' 
                  : 'Stay updated on your booking status, worker applications, and payment receipts.'}
              </p>
            </div>

            {notificationsList.length > 0 && (
              <button
                className="btn btn-outline btn-sm"
                onClick={handleMarkAll}
                disabled={markingAll}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
              >
                <CheckCheck size={16} />
                <span>Mark All as Read</span>
              </button>
            )}
          </div>

          {/* Notifications List */}
          {notificationsList.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {notificationsList.map((notif: any) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.is_read && handleMarkSingle(notif.id)}
                  style={{
                    background: notif.is_read ? '#ffffff' : '#f0fdf4',
                    border: notif.is_read ? '1px solid #e2e8f0' : '1px solid #bbf7d0',
                    borderRadius: '16px',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '16px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    cursor: notif.is_read ? 'default' : 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: notif.type === 'application' ? '#e0f2fe' : '#e6f4f3', color: notif.type === 'application' ? '#0284c7' : '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {notif.type === 'application' ? <Briefcase size={20} /> : notif.type === 'booking' ? <Calendar size={20} /> : <Info size={20} />}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                        {notif.title || 'Notification'}
                      </h3>
                      <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                        {notif.created_at ? new Date(notif.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Recently'}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.88rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                      {notif.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '48px 24px', textAlign: 'center', color: '#64748b' }}>
              <Clock size={40} style={{ margin: '0 auto 12px auto', display: 'block', opacity: 0.4 }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>No Notifications Yet</h3>
              <p style={{ fontSize: '0.9rem', margin: 0 }}>You will receive updates here when technicians respond to your bookings or job tenders.</p>
            </div>
          )}

    </PortalLayout>
  );
};
