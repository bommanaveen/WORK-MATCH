import React from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNotifications } from '../../hooks/useNotifications';
import { Loader } from '../../components/Loader';
import { Bell } from 'lucide-react';
import './AdminPages.css';

export const AdminNotifications: React.FC = () => {
  // 1. Fetch system notification alerts
  const { data: notifications, isLoading } = useNotifications();

  if (isLoading) return <Loader />;

  const notifs = Array.isArray(notifications) ? notifications : [];

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          System Notification & Signals Feed
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor live alerts, client bids, account milestones, and system signals in real-time.
        </p>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
        {notifs.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifs.map((notif: any) => (
              <div key={notif.id} style={{ display: 'flex', gap: '16px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', alignItems: 'center' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyCentent: 'center', justifyContent: 'center' }}>
                  <Bell size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>
                      {notif.title || 'System Notification'}
                    </strong>
                    <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>
                      {notif.created_at ? new Date(notif.created_at).toLocaleString() : 'Recently'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.4 }}>
                    {notif.message}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '40px 0', textAlign: 'center', color: '#64748b' }}>
            <Bell size={36} style={{ color: '#cbd5e1', marginBottom: '12px' }} />
            <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>No Signals Logged</div>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Notifications feed is currently empty.
            </span>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
