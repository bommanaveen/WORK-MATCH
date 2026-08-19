import React, { useState } from 'react';
import { 
  MapPin, 
  Calendar as CalendarIcon, 
  Key, 
  MessageSquare, 
  CheckCircle2, 
  Wind, 
  Wrench, 
  Paintbrush
} from 'lucide-react';
import { useMyBookings, useUpdateBooking } from '../hooks/useBookings';
import { useJobs, useAllJobApplications } from '../hooks/useJobs';
import { useWorkers } from '../hooks/useWorkers';
import { Loader } from '../components/Loader';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../components/PortalLayout';
import { useAuth } from '../auth/AuthContext';
import { workerUpdateApplicationStatus } from '../api/jobs';
import api from '../api/api';
import './WorkerPortal.css';

export const WorkerBookings: React.FC = () => {
  const { updateWalletBalance, refreshUser, user } = useAuth();
  const { data: apiBookings, isLoading: bookingsLoading } = useMyBookings();
  const { data: apiJobs, isLoading: jobsLoading } = useJobs();
  const { data: apiApplications, isLoading: appsLoading } = useAllJobApplications();
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();
  const { mutateAsync: updateBookingStatus } = useUpdateBooking();
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [otpInputs, setOtpInputs] = useState<Record<number, string>>({});
  const [completedJobs, setCompletedJobs] = useState<Record<number, boolean>>({});

  const isLoading = bookingsLoading || jobsLoading || appsLoading || workersLoading;

  const formatCurrency = (val: number | string) => {
    const num = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num).replace(/\s+/g, '');
  };

  const sampleWorkerBookings = [
    {
      id: 67216,
      booking_id: '#WM67216',
      service_name: 'AC Repair & Gas Refill',
      customer_name: 'Anand Kumar',
      status: 'upcoming',
      price: '₹549',
      payment_method: 'Cash on Service',
      address: 'GPS (13.0267° N, 80.0255° E), Anna Nagar, Chennai - 600040',
      time_slot: '2026-07-22 • 09:00 AM - 11:00 AM (Morning)'
    },
    {
      id: 25114,
      booking_id: '#WM25114',
      service_name: 'Pest Control Service',
      customer_name: 'Priya Sharma',
      status: 'completed',
      price: '₹899',
      payment_method: 'Cash on Service',
      address: 'GPS (13.0267° N, 80.0255° E), Anna Nagar, Chennai - 600040',
      time_slot: '2026-07-20 • 02:00 PM - 04:00 PM'
    }
  ];

  const rawBookings = Array.isArray(apiBookings) ? apiBookings : (apiBookings as any)?.results || [];
  const rawJobs = Array.isArray(apiJobs) ? apiJobs : (apiJobs as any)?.results || [];
  const rawApplications = Array.isArray(apiApplications) ? apiApplications : (apiApplications as any)?.results || [];

  // Find worker profile ID
  const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
  const myWorkerProfile = rawWorkersList.find((w: any) => w.user?.id === user?.id || w.id === user?.id || w.user?.email === user?.email);
  const workerProfileId = myWorkerProfile?.id;

  // Filter jobs list to only include jobs assigned to Naveen
  const myAssignedJobs = rawJobs.filter((job: any) => {
    const hasWorkerMatch = !!workerProfileId && (
      job.worker === workerProfileId ||
      job.worker_id === workerProfileId ||
      job.worker?.id === workerProfileId
    );
    const hasUserMatch = !!user?.id && (
      job.worker?.user?.id === user?.id ||
      (job.status === 'in_progress' && (job.accepted_by === user?.id || job.accepted_by_id === user?.id))
    );
    const hasEmailMatch = !!user?.email && (
      job.worker?.user?.email === user?.email ||
      job.worker_email === user?.email
    );
    return hasWorkerMatch || hasUserMatch || hasEmailMatch;
  });

  // Format jobs as booking-like objects for UI uniformity
  const formattedJobs = myAssignedJobs.map((job: any) => ({
    id: job.id,
    booking_id: `#WM${job.id}`,
    service_name: job.title || job.service_name || 'Home Maintenance Service',
    customer_name: job.contractor_name || job.posted_by || 'Homeowner',
    status: job.status || 'upcoming',
    price: job.budget || job.price || 500,
    payment_method: 'Online Escrow',
    address: job.location || 'Hyderabad, India',
    time_slot: job.created_at || 'Scheduled Appointment Time'
  }));

  // Format accepted applications as booking-like objects
  // Filter for worker's own applications where status is accepted
  const acceptedApplications = rawApplications.filter((app: any) => 
    app.status === 'accepted' && 
    (app.worker_id === workerProfileId || app.worker?.id === workerProfileId || app.worker?.user?.id === user?.id)
  );
  const formattedApplications = acceptedApplications.map((app: any) => {
    const job = app.job || {};
    return {
      id: job.id || app.id,
      booking_id: `#WM${job.id || app.id}`,
      service_name: job.title || app.job_title || 'Home Maintenance Service',
      customer_name: job.contractor_name || job.posted_by || 'Homeowner',
      status: app.status || 'upcoming',
      price: job.budget || job.price || 500,
      payment_method: 'Online Escrow',
      address: job.location || 'Hyderabad, India',
      time_slot: job.created_at || 'Scheduled Appointment Time'
    };
  });

  // Load from localStorage for local persistence
  let localAcceptedList = [];
  try {
    const localAcceptedStr = localStorage.getItem('worker_accepted_jobs') || '[]';
    localAcceptedList = JSON.parse(localAcceptedStr);
  } catch (e) {
    console.error(e);
  }

  // Merge everything, removing duplicates by ID
  const allMerged = [...rawBookings, ...formattedJobs, ...formattedApplications, ...localAcceptedList];
  const uniqueBookingsMap: Record<number, any> = {};
  allMerged.forEach((item: any) => {
    if (item && item.id) {
      uniqueBookingsMap[item.id] = item;
    }
  });

  const bookingsList = Object.values(uniqueBookingsMap);

  const filteredBookings = bookingsList.filter((item: any) => {
    const isDone = completedJobs[item.id] || item.status === 'completed';
    if (activeTab === 'upcoming' && isDone) return false;
    if (activeTab === 'completed' && !isDone) return false;
    return true;
  });

  const handleOtpSubmit = async (id: number, e: React.FormEvent) => {
    e.preventDefault();
    const val = otpInputs[id] || '';
    
    try {
      // Call secure backend verification & atomic escrow release endpoint
      await api.post(`/bookings/${id}/verify_otp_complete/`, { otp: val });
      
      // Update local completed status
      setCompletedJobs(prev => ({ ...prev, [id]: true }));
      
      // Update localStorage cache
      try {
        const localAcceptedStr = localStorage.getItem('worker_accepted_jobs') || '[]';
        const localAccepted = JSON.parse(localAcceptedStr);
        const updated = localAccepted.map((j: any) => {
          if (j.id === id) {
            return { ...j, status: 'completed' };
          }
          return j;
        });
        localStorage.setItem('worker_accepted_jobs', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      
      alert(`✅ OTP verified for booking #${id}! Job completed & Payment Released to Wallet.`);
      
      // Clear OTP input and reload page metrics
      setOtpInputs(prev => ({ ...prev, [id]: '' }));
      await refreshUser();
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Incorrect OTP verification code.';
      alert(`❌ ${errorMsg}`);
    }
  };

  const getServiceIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('ac')) return <Wind size={22} />;
    if (lower.includes('pest') || lower.includes('paint')) return <Paintbrush size={22} />;
    return <Wrench size={22} />;
  };

  if (isLoading) return <Loader />;

  return (
    <PortalLayout role="worker">
          <Link 
            to="/worker/dashboard" 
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

          <header className="worker-header">
        <div className="worker-header-top">
          <div className="worker-title-area">
            <h1>Assigned Bookings</h1>
            <p className="worker-subtitle">View and verify customer orders assigned to you</p>
          </div>
        </div>

        <div className="booking-tabs-scroll">
          <button 
            className={`tab-pill ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Bookings
          </button>
          <button 
            className={`tab-pill ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming / Active
          </button>
          <button 
            className={`tab-pill ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed
          </button>
        </div>
      </header>

      <main className="worker-body">
        {filteredBookings.length > 0 ? (
          filteredBookings.map((item: any) => {
            const isDone = completedJobs[item.id] || item.status === 'completed';

            return (
              <div className="worker-card-item" key={item.id}>
                <div className="worker-card-header">
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ background: '#e6f7f5', color: '#009688', padding: '10px', borderRadius: '12px' }}>
                      {getServiceIcon(item.service_name || item.service || 'Service')}
                    </div>
                    <div>
                      <h3 className="job-title-text">{item.service_name || item.service || 'Home Service'}</h3>
                      <p className="customer-name-subtext">Customer: <strong>{item.customer_name || item.customer?.name || 'Customer'}</strong> • {item.booking_id || `#WM${item.id}`}</p>
                    </div>
                  </div>

                  <div className="payout-badge-group">
                    <span className="payout-amount">{formatCurrency(item.price)}</span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{item.payment_method || 'Cash on Service'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: '#475569', margin: '12px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={16} color="#94a3b8" />
                    <span>{item.address || 'GPS Location, Anna Nagar, Chennai'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CalendarIcon size={16} color="#94a3b8" />
                    <span>{item.time_slot || '2026-07-22 • 09:00 AM - 11:00 AM'}</span>
                  </div>
                </div>

                {/* OTP Completion section */}
                {!isDone ? (
                  <form onSubmit={(e) => handleOtpSubmit(item.id, e)} className="worker-otp-verify-box">
                    <div>
                      <h4 className="otp-verify-title">
                        <Key size={15} style={{ display: 'inline', marginRight: 4 }} />
                        Job Completion OTP
                      </h4>
                      <p className="otp-verify-sub">Ask customer for code to mark done</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input 
                        type="text" 
                        maxLength={4}
                        className="otp-input-control"
                        placeholder="OTP"
                        value={otpInputs[item.id] || ''}
                        onChange={(e) => setOtpInputs({ ...otpInputs, [item.id]: e.target.value })}
                      />
                      <button type="submit" className="otp-submit-btn">Verify</button>
                    </div>
                  </form>
                ) : (
                  <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: '10px', padding: '10px 14px', color: '#15803d', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} />
                    <span>Completed & Verified with Customer OTP</span>
                  </div>
                )}

                <div className="worker-card-actions">
                  <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="btn-worker-action">
                    <MapPin size={14} />
                    <span>GPS Directions</span>
                  </a>
                  <Link to="/chat" className="btn-worker-action">
                    <MessageSquare size={14} />
                    <span>Chat Customer</span>
                  </Link>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '40px', textAlign: 'center' }}>
            <CalendarIcon size={40} color="#94a3b8" style={{ marginBottom: '16px', display: 'block', marginLeft: 'auto', marginRight: 'auto' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>
              {activeTab === 'completed' ? 'No Completed Bookings' : activeTab === 'upcoming' ? 'No Active Bookings' : 'No Assigned Bookings'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
              {activeTab === 'completed' 
                ? 'You have not completed any bookings yet.' 
                : activeTab === 'upcoming' 
                  ? 'You do not have any active bookings in progress.' 
                  : 'You do not have any bookings assigned to you yet.'}
            </p>
          </div>
        )}
      </main>
    </PortalLayout>
  );
};
