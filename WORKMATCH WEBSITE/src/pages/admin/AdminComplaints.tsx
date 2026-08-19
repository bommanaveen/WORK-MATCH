import React from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { ShieldAlert, AlertOctagon } from 'lucide-react';
import './AdminPages.css';

export const AdminComplaints: React.FC = () => {
  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Customer Disputes & Support Complaints
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Manage client escalations, dispute claims, and technician reports.
        </p>
      </div>

      {/* API GAP WARNING BANNER */}
      <div className="api-gap-banner">
        <ShieldAlert size={16} style={{ flexShrink: 0 }} />
        <span>
          <strong className="api-gap-badge">Backend API Required</strong>
          No complaints or ticket management models exist on the backend yet. A new backend database module is required to support saving complaints.
        </span>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '60px 40px', textAlign: 'center', color: '#64748b' }}>
        <AlertOctagon size={44} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
          Complaints Ledger Locked
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 auto', maxWidth: '440px', lineHeight: 1.5 }}>
          The complaints database module is currently not registered on the running REST API base. Once complaints tables are migrated, real-time ticket logs will appear here.
        </p>
      </div>
    </AdminLayout>
  );
};
