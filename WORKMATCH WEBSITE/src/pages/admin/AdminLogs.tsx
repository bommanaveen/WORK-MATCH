import React from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { ShieldAlert, FileText } from 'lucide-react';
import './AdminPages.css';

export const AdminLogs: React.FC = () => {
  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          System Audit Logs & Security Traces
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor server operations, access audits, IP signals, and record modifications.
        </p>
      </div>

      {/* API GAP WARNING BANNER */}
      <div className="api-gap-banner">
        <ShieldAlert size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong className="api-gap-badge">Backend API Required</strong>
          No administrative activity logging tables exist on the backend yet. A new backend database module is required to log server operations.
        </span>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '60px 40px', textAlign: 'center', color: '#64748b' }}>
        <FileText size={44} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
          Activity Log Locked
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 auto', maxWidth: '440px', lineHeight: 1.5 }}>
          The server audit logging endpoint is currently unregistered on the running REST API. Once logging tables are migrated, real-time activity traces will display here.
        </p>
      </div>
    </AdminLayout>
  );
};
