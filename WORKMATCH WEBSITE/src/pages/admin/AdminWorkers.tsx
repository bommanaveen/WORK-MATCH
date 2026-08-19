import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useWorkers } from '../../hooks/useWorkers';
import { useMyBookings } from '../../hooks/useBookings';
import { Loader } from '../../components/Loader';
import { ShieldAlert, Search, Eye, X } from 'lucide-react';
import './AdminPages.css';

export const AdminWorkers: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorker, setSelectedWorker] = useState<any | null>(null);

  // 1. Fetch Workers Profile List
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();
  // 2. Fetch Bookings list to compute worker stats
  const { data: allBookings, isLoading: bookingsLoading } = useMyBookings();

  const isLoading = workersLoading || bookingsLoading;

  if (isLoading) return <Loader />;

  const workers = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
  const bookings = Array.isArray(allBookings) ? allBookings : (allBookings as any)?.results || [];

  // Filter workers list
  const filteredWorkers = workers.filter((w: any) => {
    const name = (w.user_name || w.user?.name || '').toLowerCase();
    const skills = (w.skills_summary || '').toLowerCase();
    const location = (w.location || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || skills.includes(query) || location.includes(query);
  });

  // Calculate stats for selected worker
  const workerBookings = selectedWorker 
    ? bookings.filter((b: any) => b.worker === selectedWorker.user || b.worker_id === selectedWorker.user || b.worker?.id === selectedWorker.user)
    : [];

  const completedCount = workerBookings.filter((b: any) => b.status === 'completed').length;

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Technician Accounts Directory
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          View registered technicians, specialized categories, feedback ratings, and monitor active jobs.
        </p>
      </div>

      <div className="admin-details-grid">
        {/* Workers Table Column */}
        <div className="admin-table-container" style={{ margin: 0 }}>
          <div className="admin-table-actions">
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search by name, skills or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
              Found {filteredWorkers.length} Workers
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Worker ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Specialization</th>
                <th>Location</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {filteredWorkers.map((w: any) => (
                <tr 
                  key={w.id} 
                  style={{ 
                    cursor: 'pointer',
                    background: selectedWorker?.id === w.id ? '#f1f5f9' : 'transparent' 
                  }}
                  onClick={() => setSelectedWorker(w)}
                >
                  <td style={{ fontWeight: 800 }}>#WORK-{w.id}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{w.user_name || 'Service Partner'}</td>
                  <td>{w.user_email || 'No email available'}</td>
                  <td>{w.skills_summary || 'Maintenance Specialist'}</td>
                  <td>{w.location || 'Hyderabad'}</td>
                  <td style={{ fontWeight: 800, color: '#eab308' }}>★ {w.rating || '5.0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Worker Details Side Panel */}
        <div className="admin-panel">
          {selectedWorker ? (
            <div>
              <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 className="admin-widget-title">Technician Profile</h3>
                <button 
                  onClick={() => setSelectedWorker(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* API GAP BANNER FOR ACCOUNT BLOCKING */}
              <div className="api-gap-banner">
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span>
                  <strong className="api-gap-badge">Backend API Required</strong>
                  Modifying account status is restricted in REST. Update directly via the{' '}
                  <a 
                    href="http://localhost:8000/admin/accounts/user/" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="django-admin-link"
                  >
                    Django Admin users panel
                  </a>.
                </span>
              </div>

              <div className="admin-info-list" style={{ marginBottom: '24px' }}>
                <div className="admin-info-item">
                  <span className="admin-info-label">Full Name</span>
                  <span className="admin-info-value">{selectedWorker.user_name || 'Service Partner'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Email Address</span>
                  <span className="admin-info-value">{selectedWorker.user_email}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Bio Description</span>
                  <span className="admin-info-value" style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 500 }}>
                    "{selectedWorker.bio || 'Professional service partner on WorkMatch.'}"
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Specialist Skills</span>
                  <span className="admin-info-value">{selectedWorker.skills_summary || 'General Maintenance'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Aadhaar Number Identification</span>
                  <span className="admin-info-value" style={{ letterSpacing: '0.5px' }}>
                    {selectedWorker.aadhaar_number ? `xxxx-xxxx-${selectedWorker.aadhaar_number.slice(-4)}` : 'Not Provided'}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Withdrawable Earnings</span>
                  <span className="admin-info-value" style={{ color: '#059669', fontWeight: 900 }}>
                    ₹{Number(selectedWorker.withdrawn_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Operations Summary */}
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#334155', margin: '0 0 10px 0' }}>
                  Platform Statistics
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Total Assignments:</span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{workerBookings.length} Bookings</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Completed Jobs:</span>
                    <strong style={{ fontSize: '1.05rem', color: '#059669' }}>{completedCount} Services</strong>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px 0' }}>
              <Eye size={32} style={{ marginBottom: '12px', color: '#cbd5e1' }} />
              <span>Select a worker account to view complete profile and credentials.</span>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
