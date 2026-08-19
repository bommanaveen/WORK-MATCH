import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useJobs, useAllJobApplications } from '../../hooks/useJobs';
import { Loader } from '../../components/Loader';
import { ShieldAlert, Search, Eye, X, Briefcase, FileText } from 'lucide-react';
import './AdminPages.css';

export const AdminJobs: React.FC = () => {
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  // 1. Fetch Tenders list
  const { data: allJobs, isLoading: jobsLoading } = useJobs();
  // 2. Fetch Proposals list
  const { data: allApps, isLoading: appsLoading } = useAllJobApplications();

  const isLoading = jobsLoading || appsLoading;

  if (isLoading) return <Loader />;

  const jobs = Array.isArray(allJobs) ? allJobs : (allJobs as any)?.results || [];
  const applications = Array.isArray(allApps) ? allApps : (allApps as any)?.results || [];

  const formatCurrency = (val: number | string) => {
    const num = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num).replace(/\s+/g, '');
  };

  // Applications for the selected job tender
  const jobApplications = selectedJob 
    ? applications.filter((app: any) => app.job === selectedJob.id || app.job_id === selectedJob.id || app.job?.id === selectedJob.id)
    : [];

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Job Tenders & Bid Proposals Ledger
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor customer service listings, active contractor requests, and technician quote applications.
        </p>
      </div>

      <div className="admin-details-grid">
        {/* Jobs Table Column */}
        <div className="admin-table-container" style={{ margin: 0 }}>
          <div className="admin-table-actions">
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
              Total Job Tenders: {jobs.length}
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Title</th>
                <th>Contractor</th>
                <th>Budget</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job: any) => (
                <tr 
                  key={job.id} 
                  style={{ 
                    cursor: 'pointer',
                    background: selectedJob?.id === job.id ? '#f1f5f9' : 'transparent' 
                  }}
                  onClick={() => setSelectedJob(job)}
                >
                  <td style={{ fontWeight: 800 }}>#JOB-{job.id}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{job.title || 'Maintenance Service'}</td>
                  <td>{job.contractor_name || job.posted_by || `Customer #${job.contractor}`}</td>
                  <td style={{ fontWeight: 800 }}>{formatCurrency(job.budget || job.price || 0)}</td>
                  <td>
                    <span className={`admin-status-pill ${job.status || 'open'}`}>
                      {job.status || 'Open'}
                    </span>
                  </td>
                  <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                    {job.created_at ? new Date(job.created_at).toLocaleDateString() : 'Recently'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Job details and proposals sidebar */}
        <div className="admin-panel">
          {selectedJob ? (
            <div>
              <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 className="admin-widget-title">Tender Details</h3>
                <button 
                  onClick={() => setSelectedJob(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* API GAP BANNER FOR JOB MUTATIONS */}
              <div className="api-gap-banner">
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span>
                  <strong className="api-gap-badge">Backend API Required</strong>
                  Modifying or canceling active job tenders is restricted in REST. Update status directly via the{' '}
                  <a 
                    href="http://localhost:8000/admin/jobs/job/" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="django-admin-link"
                  >
                    Django Admin jobs panel
                  </a>.
                </span>
              </div>

              <div className="admin-info-list" style={{ marginBottom: '20px' }}>
                <div className="admin-info-item">
                  <span className="admin-info-label">Tender Title</span>
                  <span className="admin-info-value">{selectedJob.title}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Description</span>
                  <span className="admin-info-value" style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 500, lineHeight: 1.4 }}>
                    {selectedJob.description || 'No description provided.'}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Location</span>
                  <span className="admin-info-value">{selectedJob.location || 'Not Specified'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Total Assigned Budget</span>
                  <span className="admin-info-value" style={{ color: '#0d9488', fontWeight: 900 }}>
                    {formatCurrency(selectedJob.budget || selectedJob.price || 0)}
                  </span>
                </div>
              </div>

              {/* Worker Proposals list for this job */}
              <div style={{ marginTop: '24px' }}>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1e293b', margin: '0 0 12px 0', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
                  Technician Proposals ({jobApplications.length})
                </h4>

                {jobApplications.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {jobApplications.map((app: any) => (
                      <div key={app.id} style={{ background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>
                            {app.worker_name || app.worker?.name || `Worker ID #${app.worker}`}
                          </strong>
                          <span className={`admin-status-pill ${app.status}`} style={{ fontSize: '0.65rem', padding: '2px 8px' }}>
                            {app.status}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: '#64748b', display: 'block', fontStyle: 'italic', marginBottom: '4px' }}>
                          "{app.cover_message || 'Interested in performing this service.'}"
                        </span>
                        <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', fontWeight: 600 }}>
                          Submitted: {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Recently'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', color: '#64748b', fontSize: '0.8rem' }}>
                    No workers have applied or bid on this job tender yet.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px 0' }}>
              <Briefcase size={32} style={{ marginBottom: '12px', color: '#cbd5e1' }} />
              <span>Select a job tender to check full scope details and technician bid history.</span>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
