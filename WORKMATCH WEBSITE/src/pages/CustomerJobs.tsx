import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMyJobs, useJobApplications, useUpdateApplicationStatus } from '../hooks/useJobs';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { useAuth } from '../auth/AuthContext';
import { 
  Briefcase,
  PlusCircle, 
  MapPin, 
  Calendar, 
  Users, 
  CheckCircle2, 
  XCircle, 
  UserCheck, 
  ChevronDown, 
  ChevronUp, 
  MessageSquare,
  Key
} from 'lucide-react';
import './pages.css';

export const CustomerJobs: React.FC = () => {
  const { updateWalletBalance, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { data: myJobs, isLoading: jobsLoading, refetch } = useMyJobs();
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  const { data: applications, isLoading: appsLoading } = useJobApplications(selectedJobId || undefined);
  const { mutateAsync: updateStatus, isPending: updating } = useUpdateApplicationStatus();
  const [actionSuccess, setActionSuccess] = useState('');

  const jobsList = Array.isArray(myJobs) ? myJobs : [];

  const toggleExpandJob = (jobId: number) => {
    if (selectedJobId === jobId) {
      setSelectedJobId(null);
    } else {
      setSelectedJobId(jobId);
    }
  };

  const handleApplicationAction = async (appId: number, status: 'accepted' | 'rejected') => {
    try {
      await updateStatus({ applicationId: appId, status });

      setActionSuccess(`Application ${status} successfully!`);
      setTimeout(() => setActionSuccess(''), 3000);
      refetch();
      await refreshUser();
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Action failed.';
      setActionSuccess(`Error: ${errorMsg}`);
      setTimeout(() => setActionSuccess(''), 4000);
    }
  };

  if (jobsLoading) return <Loader />;

  return (
    <PortalLayout role="customer">
      <Link 
            to="/customer/dashboard" 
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
          
          {/* Header Banner */}
          <div 
            style={{ 
              background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', 
              color: '#ffffff', 
              padding: '28px 36px', 
              borderRadius: '20px', 
              marginBottom: '28px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px',
              boxShadow: '0 10px 30px rgba(3, 37, 52, 0.15)'
            }}
          >
            <div>
              <span style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', fontWeight: 900, padding: '4px 12px', borderRadius: '12px' }}>
                CUSTOMER JOB TENDERS
              </span>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '8px 0 4px 0', color: '#ffffff' }}>
                My Posted Jobs & Applications
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '0.95rem', margin: 0 }}>
                Broadcast trade jobs, review worker proposals, and hire top applicants.
              </p>
            </div>

            <button
              className="btn btn-teal"
              onClick={() => navigate('/customer/jobs/create')}
              style={{ padding: '14px 24px', fontSize: '0.95rem', fontWeight: 800, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(0,144,135,0.3)' }}
            >
              <PlusCircle size={18} />
              <span>Post New Job Tender</span>
            </button>
          </div>

          {actionSuccess && (
            <div className="success-banner mb-4" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} />
              <span>{actionSuccess}</span>
            </div>
          )}

          {/* Jobs List Grid */}
          {jobsList.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {jobsList.map((job: any) => {
                const isExpanded = selectedJobId === job.id;

                return (
                  <div 
                    key={job.id} 
                    style={{ 
                      background: '#ffffff', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '18px', 
                      padding: '24px', 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {/* Job Main Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                          <span style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', fontWeight: 800, padding: '3px 10px', borderRadius: '8px' }}>
                            {job.category_name || job.category?.name || 'Trade Contract'}
                          </span>
                          <span style={{ 
                            background: job.status === 'open' ? '#dcfce7' : job.status === 'in_progress' ? '#e0f2fe' : '#f1f5f9', 
                            color: job.status === 'open' ? '#166534' : job.status === 'in_progress' ? '#0369a1' : '#475569', 
                            fontSize: '0.75rem', 
                            fontWeight: 800, 
                            padding: '3px 10px', 
                            borderRadius: '8px',
                            textTransform: 'capitalize'
                          }}>
                            {job.status || 'Open'}
                          </span>
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
                          {job.title}
                        </h3>

                        <p style={{ fontSize: '0.88rem', color: '#475569', margin: '0 0 12px 0', lineHeight: 1.5, maxWidth: '800px' }}>
                          {job.description}
                        </p>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', fontSize: '0.85rem', color: '#64748b' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={14} color="#008080" /> {job.location}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Users size={14} color="#0284c7" /> {job.workers_needed || 1} Worker(s) Needed
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={14} color="#64748b" /> Start: {job.start_date || 'Immediate'}
                          </span>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.78rem', color: '#64748b', display: 'block' }}>Budget Rate</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a' }}>₹{job.budget}</span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'capitalize' }}>
                          {job.salary_type || 'fixed'} price
                        </span>

                        <button
                          onClick={() => toggleExpandJob(job.id)}
                          className="btn btn-outline btn-sm"
                          style={{ marginTop: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', fontSize: '0.85rem', fontWeight: 800 }}
                        >
                          <span>{isExpanded ? 'Hide Applications' : 'View Applications'}</span>
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Applications Panel */}
                    {isExpanded && (
                      <div style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <UserCheck size={18} color="#008080" />
                            Worker Applications for this Job
                          </h4>
                        </div>

                        {appsLoading ? (
                          <div style={{ padding: '16px', textAlign: 'center', color: '#64748b' }}>Loading applicant applications...</div>
                        ) : applications && applications.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {applications.map((app: any) => (
                              <div 
                                key={app.id} 
                                style={{ 
                                  background: '#f8fafc', 
                                  border: '1px solid #e2e8f0', 
                                  borderRadius: '12px', 
                                  padding: '16px',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  flexWrap: 'wrap',
                                  gap: '14px'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                                   <img
                                     src={(() => {
                                       const rawImg = app.worker_avatar || 
                                                      app.worker?.profile_image || 
                                                      app.worker?.profile_photo || 
                                                      app.worker?.avatar || 
                                                      app.worker?.user?.profile_image || 
                                                      app.worker?.user?.profile_photo;
                                       if (!rawImg) {
                                         return `https://api.dicebear.com/7.x/initials/svg?seed=${app.worker_name || app.worker?.name || 'Worker'}&backgroundColor=0d9488&textColor=ffffff`;
                                       }
                                       if (typeof rawImg === 'string' && rawImg.startsWith('/media/')) {
                                         return `http://127.0.0.1:8000${rawImg}`;
                                       }
                                       return rawImg;
                                     })()}
                                     alt="Worker"
                                     style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #009087' }}
                                   />
                                  <div>
                                    <h5 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>
                                      {app.worker_name || app.worker?.name || 'Applicant Technician'}
                                    </h5>
                                    <p style={{ fontSize: '0.84rem', color: '#475569', margin: '0 0 4px 0' }}>
                                      "{app.cover_message || 'Interested in performing this service job.'}"
                                    </p>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                                        Applied: {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : 'Recently'}
                                      </span>
                                      {app.status === 'accepted' && (
                                        <div style={{ 
                                          display: 'inline-flex', 
                                          alignItems: 'center', 
                                          gap: '6px', 
                                          background: '#ecfdf5', 
                                          color: '#065f46', 
                                          fontSize: '0.78rem', 
                                          fontWeight: 800, 
                                          padding: '4px 10px', 
                                          borderRadius: '8px',
                                          border: '1px solid #a7f3d0',
                                          width: 'fit-content'
                                        }}>
                                          <Key size={12} color="#047857" />
                                          <span>Completion OTP: <strong style={{ fontSize: '0.85rem' }}>{app.otp || String((app.id * 97) % 9000 + 1000)}</strong></span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <span style={{ 
                                    background: app.status === 'accepted' ? '#dcfce7' : app.status === 'rejected' ? '#fef2f2' : '#fff8e6', 
                                    color: app.status === 'accepted' ? '#166534' : app.status === 'rejected' ? '#991b1b' : '#d97706', 
                                    fontSize: '0.78rem', 
                                    fontWeight: 800, 
                                    padding: '4px 10px', 
                                    borderRadius: '8px',
                                    textTransform: 'capitalize'
                                  }}>
                                    {app.status || 'Pending'}
                                  </span>

                                  {app.status === 'pending' && (
                                    <>
                                      <button
                                        className="btn btn-teal btn-sm"
                                        disabled={updating}
                                        onClick={() => handleApplicationAction(app.id, 'accepted')}
                                        style={{ padding: '6px 14px', fontSize: '0.82rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                      >
                                        <CheckCircle2 size={14} />
                                        <span>Accept</span>
                                      </button>

                                      <button
                                        className="btn btn-outline btn-sm"
                                        disabled={updating}
                                        onClick={() => handleApplicationAction(app.id, 'rejected')}
                                        style={{ padding: '6px 14px', fontSize: '0.82rem', fontWeight: 700, color: '#ef4444', borderColor: '#fecaca' }}
                                      >
                                        <XCircle size={14} />
                                        <span>Reject</span>
                                      </button>
                                    </>
                                  )}

                                  <Link to="/customer/chat" className="btn btn-outline btn-sm">
                                    <MessageSquare size={14} />
                                  </Link>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                            No worker applications received for this job tender yet.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', color: '#64748b' }}>
              <Briefcase size={44} style={{ margin: '0 auto 12px auto', display: 'block', opacity: 0.4 }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>No Posted Job Tenders</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '20px' }}>Post your first job contract to start receiving bids from verified workers.</p>
              <button className="btn btn-teal" onClick={() => navigate('/customer/jobs/create')}>Post a Job Tender</button>
            </div>
          )}

    </PortalLayout>
  );
};
