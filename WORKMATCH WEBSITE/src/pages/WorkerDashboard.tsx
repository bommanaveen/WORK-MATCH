import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useJobs, useMyJobs, useAllJobApplications } from '../hooks/useJobs';
import { useWorkers } from '../hooks/useWorkers';
import { workerUpdateApplicationStatus } from '../api/jobs';
import { useMyBookings, useUpdateBooking } from '../hooks/useBookings';
import { usePayments } from '../hooks/usePayments';
import api from '../api/api';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { 
  DollarSign, 
  Briefcase, 
  FileText, 
  Star, 
  MapPin, 
  Calendar as CalendarIcon, 
  MessageSquare, 
  CheckCircle2, 
  TrendingUp, 
  Navigation, 
  Eye, 
  ShieldCheck, 
  Clock, 
  Power, 
  Activity, 
  CheckSquare, 
  Award,
  Wallet,
  Send,
  Search,
  History
} from 'lucide-react';
import './WorkerPortal.css';

export const WorkerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateWalletBalance, refreshUser } = useAuth();
  const { data: jobs, isLoading: jobsLoading } = useJobs();
  const { data: bookings, isLoading: bookingsLoading } = useMyBookings();
  const { data: apiJobs } = useMyJobs();
  const { data: apiApplications } = useAllJobApplications();
  const { data: payments, isLoading: paymentsLoading } = usePayments();
  const { data: workers } = useWorkers();
  const { mutateAsync: updateBookingStatus } = useUpdateBooking();

  const [isOnline, setIsOnline] = useState(true);

  React.useEffect(() => {
    const handleStatusChange = () => {
      const stored = localStorage.getItem('worker_online_status');
      setIsOnline(stored !== 'offline');
    };
    window.addEventListener('worker-online-status-changed', handleStatusChange);
    handleStatusChange();
    return () => {
      window.removeEventListener('worker-online-status-changed', handleStatusChange);
    };
  }, []);

  const formatCurrency = (val: number | string) => {
    const num = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num).replace(/\s+/g, '');
  };

  const [otpInputs, setOtpInputs] = useState<Record<number, string>>({});
  const [completedJobs, setCompletedJobs] = useState<Record<number, boolean>>({});
  const [selectedTimeframe, setSelectedTimeframe] = useState('This Month');

  const workerName = user?.name || user?.first_name || (user?.email ? user.email.split('@')[0] : 'Shivakumar');

  const paymentsList = Array.isArray(payments) ? payments : (payments as any)?.results || [];
  const rawBookings = Array.isArray(bookings) ? bookings : (bookings as any)?.results || [];
  const rawJobs = Array.isArray(jobs) ? jobs : (jobs as any)?.results || [];
  const rawApplications = Array.isArray(apiApplications) ? apiApplications : (apiApplications as any)?.results || [];

  // Find worker profile ID
  const rawWorkersList = Array.isArray(workers) ? workers : (workers as any)?.results || [];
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
  const jobsList = Array.isArray(jobs) ? jobs : (jobs as any)?.results || [];

  const workerProfile = workers?.find((w: any) => w.user?.id === user?.id) || null;

  const activeBookings = bookingsList.filter((b: any) => b.status === 'upcoming' || b.status === 'in_progress' || b.status === 'confirmed' || b.status === 'accepted');
  const currentActiveJob = activeBookings[0] || null;

  const myBookingIds = bookingsList.map((b: any) => b.id);
  const workerPayments = paymentsList.filter((p: any) => {
    const pBookingId = Number(p.booking || p.booking_id);
    const isMyBooking = pBookingId && myBookingIds.includes(pBookingId);
    const isMyWorker = p.worker === user?.id || p.worker_id === user?.id || p.worker?.id === user?.id;
    return isMyBooking || isMyWorker;
  });

  // Get today's local date string (YYYY-MM-DD)
  const todayStr = new Date().toLocaleDateString('sv-SE');

  const todayPayments = workerPayments.filter((p: any) => {
    const pDate = p.paid_at || p.created_at || '';
    return pDate.startsWith(todayStr);
  });

  const completedTodayBookings = bookingsList.filter((b: any) => {
    const isDone = b.status === 'completed' || completedJobs[b.id];
    if (completedJobs[b.id]) return true;
    const bDate = b.date || b.updated_at || '';
    const isToday = bDate.includes(todayStr) || bDate.includes(new Date().toLocaleDateString()) || b.time_slot === 'Scheduled Appointment Time';
    return isDone && isToday;
  });

  const completedTodayBookingsSum = completedTodayBookings.reduce((sum: number, b: any) => sum + (Number(String(b.price).replace(/[^0-9.-]/g, '')) || 0), 0);

  // Deduplicate today's payments to prevent duplicate data
  const uniqueTodayPaymentsMap = new Map<number, any>();
  todayPayments.forEach((p: any) => {
    const bid = Number(p.booking || p.booking_id || p.id);
    if (!uniqueTodayPaymentsMap.has(bid)) {
      uniqueTodayPaymentsMap.set(bid, p);
    }
  });
  const dedupedTodayPayments = Array.from(uniqueTodayPaymentsMap.values());
  const todayEarningsVal = dedupedTodayPayments.reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0) || completedTodayBookingsSum;

  const activeJobsCnt = activeBookings.length;
  const pendingReqCnt = jobsList.filter((j: any) => j.status === 'open' || !j.status).length;
  const ratingVal = workerProfile?.rating || '4.8';
  const reviewsCnt = workerProfile?.total_reviews || workerProfile?.reviews_count || 0;

  // Determine dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formatBookingDate = (dateStr: string) => {
    if (!dateStr) return 'Active Today';
    return new Date(dateStr).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getServiceImage = (categoryName?: string) => {
    const name = String(categoryName || '').toLowerCase();
    if (name.includes('ac') || name.includes('appliance')) {
      return 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=150';
    }
    if (name.includes('elect')) {
      return 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=150';
    }
    if (name.includes('plumb')) {
      return 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&q=80&w=150';
    }
    if (name.includes('clean') || name.includes('pest')) {
      return 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=150';
    }
    return 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=150';
  };

  const handleVerifyOtp = async (bookingId: number, e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otpInputs[bookingId] || '';
    
    try {
      // Call secure backend verification & atomic escrow release endpoint
      await api.post(`/bookings/${bookingId}/verify_otp_complete/`, { otp: enteredOtp });
      
      // Update local completed status
      setCompletedJobs(prev => ({ ...prev, [bookingId]: true }));
      
      // Update localStorage cache
      try {
        const localAcceptedStr = localStorage.getItem('worker_accepted_jobs') || '[]';
        const localAccepted = JSON.parse(localAcceptedStr);
        const updated = localAccepted.map((j: any) => {
          if (j.id === bookingId) {
            return { ...j, status: 'completed' };
          }
          return j;
        });
        localStorage.setItem('worker_accepted_jobs', JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      
      alert('🎉 Customer OTP Verified! Job marked as Completed & Payment Released to Wallet.');
      
      // Clear OTP inputs and reload dashboard metrics
      setOtpInputs(prev => ({ ...prev, [bookingId]: '' }));
      await refreshUser();
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Incorrect OTP verification code.';
      alert(`❌ ${errorMsg}`);
    }
  };

  const openDbJobs = jobsList.filter((j: any) => j.status === 'open' || !j.status);
  const dbOpenRequests = openDbJobs.map((j: any) => ({
    id: j.id,
    category: j.category_name || j.category || 'General',
    distance: 'Local Area',
    title: j.title || 'Service Request',
    location: j.location || 'Hyderabad, India',
    price: j.budget ? `₹${j.budget}` : (j.price ? `₹${j.price}` : '₹499'),
    time: j.created_at ? new Date(j.created_at).toLocaleDateString() : 'Active Today',
    categoryColor: '#e6f4f3',
    categoryTextColor: '#008080'
  }));

  const recentRequests = dbOpenRequests.length > 0 ? dbOpenRequests.slice(0, 4) : [
    {
      id: 1,
      category: 'AC Service',
      distance: '2.5 km',
      title: 'Split AC Installation',
      location: 'Madhapur, Hyderabad',
      price: '₹800',
      time: 'Today, 10:30 AM',
      categoryColor: '#e0f2fe',
      categoryTextColor: '#0284c7'
    },
    {
      id: 2,
      category: 'Plumbing',
      distance: '3.1 km',
      title: 'Bathroom Fitting',
      location: 'Kondapur, Hyderabad',
      price: '₹600',
      time: 'Today, 09:15 AM',
      categoryColor: '#dcfce7',
      categoryTextColor: '#166534'
    },
    {
      id: 3,
      category: 'Electrical',
      distance: '1.8 km',
      title: 'Fan Installation',
      location: 'Gachibowli, Hyderabad',
      price: '₹950',
      time: 'Yesterday, 06:45 PM',
      categoryColor: '#fef3c7',
      categoryTextColor: '#b45309'
    },
    {
      id: 4,
      category: 'AC Service',
      distance: '4.2 km',
      title: 'AC Gas Refilling',
      location: 'Hi-Tech City, Hyderabad',
      price: '₹750',
      time: 'Yesterday, 04:20 PM',
      categoryColor: '#e0f2fe',
      categoryTextColor: '#0284c7'
    }
  ];

  if (jobsLoading || bookingsLoading || paymentsLoading) return <Loader />;

  return (
    <PortalLayout role="worker">
        
        {/* HERO GREETING & ONLINE AVAILABILITY CARD */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: '24px', marginBottom: '28px', alignItems: 'center' }}>
          
          {/* Left Greeting */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {getGreeting()}, {workerName} 👋
              </h1>
              <p style={{ fontSize: '0.98rem', color: '#64748b', margin: 0 }}>
                Here's what's happening with your work today.
              </p>
            </div>

            <div className="hero-tech-illustration">
              <svg width="120" height="90" viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Background Tech Graphic */}
                <circle cx="60" cy="50" r="35" fill="#e6f7f5" />
                <path d="M45 65C45 45 75 45 75 65" fill="#009688" opacity="0.3" />
                {/* Wrench Symbol */}
                <path d="M50 35L70 55M65 30C68 27 75 32 72 35L67 40L60 33L65 30Z" stroke="#008080" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Right Availability Toggle Card */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block', marginBottom: '2px' }}>You are</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: isOnline ? '#22c55e' : '#94a3b8' }}></span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: isOnline ? '#15803d' : '#475569', margin: 0 }}>
                {isOnline ? 'Online & Available' : 'Offline / Away'}
              </h3>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '0 0 14px 0' }}>
              {isOnline ? 'You will receive new job requests' : 'Job requests are currently paused'}
            </p>
            <button
              onClick={() => {
                const newStatus = !isOnline;
                localStorage.setItem('worker_online_status', newStatus ? 'online' : 'offline');
                window.dispatchEvent(new Event('worker-online-status-changed'));
              }}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#0f172a',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <CalendarIcon size={16} color="#008080" />
              <span>Update Availability</span>
            </button>
          </div>
        </div>

        {/* TOP 4 METRICS CARDS ROW */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          
          {/* Card 1: Today's Earnings */}
          <div 
            onClick={() => navigate('/worker/earnings')}
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '22px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'all 0.2s ease' }}
            className="quick-action-hover-card"
          >
            <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={26} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Today's Earnings</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{formatCurrency(todayEarningsVal)}</span>
              <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px', marginTop: '2px' }}>
                <TrendingUp size={12} /> +12% from yesterday
              </span>
            </div>
          </div>

          {/* Card 2: Active Jobs */}
          <div 
            onClick={() => navigate('/worker/bookings')}
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '22px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'all 0.2s ease' }}
            className="quick-action-hover-card"
          >
            <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Briefcase size={26} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Active Jobs</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{activeJobsCnt}</span>
              <span style={{ fontSize: '0.72rem', color: '#0284c7', fontWeight: 700, marginTop: '2px', display: 'block' }}>
                In Progress ({bookingsList.filter((b: any) => b.status === 'completed').length} Completed)
              </span>
            </div>
          </div>

          {/* Card 3: Pending Requests */}
          <div 
            onClick={() => navigate('/worker/jobs')}
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '22px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'all 0.2s ease' }}
            className="quick-action-hover-card"
          >
            <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={26} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'block' }}>New Job Requests</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{pendingReqCnt}</span>
              <span style={{ fontSize: '0.75rem', color: '#d97706', fontWeight: 700, marginTop: '2px', display: 'block' }}>New job requests</span>
            </div>
          </div>

          {/* Card 4: Rating */}
          <div 
            onClick={() => navigate('/worker/profile')}
            style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '22px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer', transition: 'all 0.2s ease' }}
            className="quick-action-hover-card"
          >
            <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Star size={26} fill="#9333ea" />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Rating</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{ratingVal} ★</span>
              <span style={{ fontSize: '0.75rem', color: '#9333ea', fontWeight: 700, marginTop: '2px', display: 'block' }}>{reviewsCnt} total reviews</span>
            </div>
          </div>

        </div>

        {/* MIDDLE SECTION — ACTIVE JOB */}
        <div style={{ marginBottom: '32px' }}>
          
          {/* LEFT: ACTIVE BOOKINGS CARD */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={20} color="#0d9488" /> Active Bookings ({activeBookings.length})
              </h2>
            </div>

            {activeBookings.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {activeBookings.map((booking: any) => {
                  const isDone = completedJobs[booking.id] || booking.status === 'completed';

                  return (
                    <div 
                      key={booking.id} 
                      style={{ 
                        border: '1px solid #e2e8f0', 
                        borderRadius: '16px', 
                        padding: '20px',
                        background: '#ffffff',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.01)',
                        position: 'relative'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.75rem', fontWeight: 800, padding: '3px 10px', borderRadius: '8px', textTransform: 'uppercase' }}>
                          {booking.service_name || booking.service || 'Home Service'}
                        </span>
                        <span style={{ 
                          background: isDone ? '#dcfce7' : '#fff8e6', 
                          color: isDone ? '#166534' : '#b45309', 
                          fontSize: '0.75rem', 
                          fontWeight: 800, 
                          padding: '4px 12px', 
                          borderRadius: '12px',
                          textTransform: 'capitalize'
                        }}>
                          {isDone ? 'Completed' : String(booking.status).replace('_', ' ')}
                        </span>
                      </div>

                      {/* Active Job Item Details */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                                Customer: <strong>{booking.customer_name || booking.customer?.name || 'Customer'}</strong> • Booking ID: <strong>{booking.booking_id || booking.bookingId || `#WM${booking.id}`}</strong>
                              </p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0f172a', display: 'block' }}>
                                {formatCurrency(booking.price)}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                {booking.payment_method === 'online' || booking.paymentType === 'Payment Online' ? 'Online Payment' : 'Cash on Service'}
                              </span>
                            </div>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px', fontSize: '0.82rem', color: '#475569' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <MapPin size={14} color="#008080" />
                              <span>{booking.address || 'Service Location'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <CalendarIcon size={14} color="#64748b" />
                              <span>{formatBookingDate(booking.date)} • {booking.time_slot || 'Morning Slot'}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Verify Customer OTP Box */}
                      {!isDone ? (
                        <form onSubmit={(e) => handleVerifyOtp(booking.id, e)} style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ShieldCheck size={20} color="#16a34a" />
                            <div>
                              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#14532d', margin: '0 0 2px 0' }}>Verify Customer OTP</h4>
                              <p style={{ fontSize: '0.75rem', color: '#166534', margin: 0 }}>Enter 4-digit code to complete the job</p>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input
                              type="text"
                              maxLength={4}
                              placeholder="OTP"
                              value={otpInputs[booking.id] || ''}
                              onChange={(e) => setOtpInputs({ ...otpInputs, [booking.id]: e.target.value })}
                              style={{ width: '80px', padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', textAlign: 'center', fontSize: '0.88rem', fontWeight: 800, letterSpacing: '1px', outline: 'none' }}
                            />
                            <button type="submit" className="btn btn-teal" style={{ padding: '6px 14px', borderRadius: '8px', fontWeight: 800, fontSize: '0.8rem', background: '#009087', color: '#ffffff', border: 'none', cursor: 'pointer' }}>
                              Verify
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: '14px', padding: '10px 16px', color: '#15803d', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                          <CheckCircle2 size={16} />
                          <span style={{ fontSize: '0.82rem' }}>Job Verified & Completed! Payment credited to your wallet.</span>
                        </div>
                      )}

                      {/* Action Buttons Row */}
                      <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                        <button 
                          className="btn btn-outline" 
                          onClick={() => navigate(`/worker/bookings`)}
                          style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 700, borderRadius: '8px', border: '1px solid #cbd5e1', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        >
                          <Eye size={14} />
                          <span>Details</span>
                        </button>

                        <a 
                          href="https://maps.google.com" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="btn btn-outline"
                          style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 700, borderRadius: '8px', border: '1px solid #cbd5e1', color: '#334155', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        >
                          <Navigation size={14} color="#008080" />
                          <span>Navigate</span>
                        </a>

                        <button 
                          className="btn btn-outline" 
                          onClick={() => navigate(`/worker/chat`, { state: { worker: { id: booking.id, name: booking.customer_name || 'Customer' } } })}
                          style={{ flex: 1, padding: '8px', fontSize: '0.8rem', fontWeight: 700, borderRadius: '8px', border: '1px solid #cbd5e1', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                        >
                          <MessageSquare size={14} color="#0284c7" />
                          <span>Chat</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
                <Briefcase size={40} color="#94a3b8" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>No Active Assigned Orders</h3>
                <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 20px 0', maxWidth: '280px' }}>
                  You do not have any bookings in progress. Accept jobs from the marketplace to get started.
                </p>
                <button 
                  onClick={() => navigate('/worker/jobs')}
                  className="btn btn-teal"
                  style={{ padding: '8px 20px', fontSize: '0.88rem', fontWeight: 800, borderRadius: '8px' }}
                >
                  Browse Job Marketplace
                </button>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SECTION — RECENT ASSIGNED ORDERS TABLE */}
        <div style={{ marginTop: '12px' }}>
          {/* RECENT BOOKINGS TABLE SECTION (MATCHING CUSTOMER DESIGN & REAL-TIME DATA) */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Recent Assigned Orders</h3>
              <Link to="/worker/bookings" style={{ color: '#0d9488', fontWeight: 800, textDecoration: 'none', fontSize: '0.85rem' }}>
                View All
              </Link>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <th style={{ padding: '12px' }}>SERVICE</th>
                    <th style={{ padding: '12px' }}>CUSTOMER</th>
                    <th style={{ padding: '12px' }}>DATE & TIME</th>
                    <th style={{ padding: '12px' }}>STATUS</th>
                    <th style={{ padding: '12px' }}>AMOUNT</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingsList.length > 0 ? (
                    bookingsList.slice(0, 5).map((booking: any, idx: number) => {
                      const statusStyles: { [key: string]: { bg: string; text: string } } = {
                        completed: { bg: '#dcfce7', text: '#166534' },
                        upcoming: { bg: '#fff8e6', text: '#d97706' },
                        in_progress: { bg: '#e0f2fe', text: '#0369a1' },
                        cancelled: { bg: '#fef2f2', text: '#dc2626' }
                      };
                      const currentStatusStyle = statusStyles[booking.status] || { bg: '#f1f5f9', text: '#475569' };
                      
                      const displayPrice = formatCurrency(booking.price);
                      
                      return (
                        <tr key={booking.id || idx} style={{ borderBottom: idx === bookingsList.slice(0, 5).length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img 
                              src={getServiceImage(booking.category_name || booking.service_name || '')} 
                              alt="Service" 
                              style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} 
                            />
                            <span>{booking.service_name || booking.service || 'Home Service'}</span>
                          </td>
                          <td style={{ padding: '14px 12px', color: '#334155', fontWeight: 700 }}>
                            {booking.customer_name || booking.customer?.name || 'Customer'}
                          </td>
                          <td style={{ padding: '14px 12px', color: '#64748b', fontSize: '0.82rem' }}>
                            {formatBookingDate(booking.date)} • {booking.time_slot || 'Morning Slot'}
                          </td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ 
                              background: currentStatusStyle.bg, 
                              color: currentStatusStyle.text, 
                              fontSize: '0.75rem', 
                              fontWeight: 800, 
                              padding: '4px 10px', 
                              borderRadius: '8px',
                              textTransform: 'capitalize'
                            }}>
                              {String(booking.status).replace('_', ' ')}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', fontWeight: 900, color: '#0f172a' }}>
                            {displayPrice}
                          </td>
                          <td style={{ padding: '14px 12px', textAlign: 'right' }}>
                            <button 
                              onClick={() => navigate(`/worker/bookings`)}
                              style={{ padding: '6px 16px', borderRadius: '8px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ padding: '24px 12px', textAlign: 'center', color: '#64748b' }}>
                        No recent bookings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

    </PortalLayout>
  );
};
