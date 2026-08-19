import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useMyBookings } from '../hooks/useBookings';
import { useWorkers } from '../hooks/useWorkers';
import { useMyJobs } from '../hooks/useJobs';
import { useUnreadNotificationCount } from '../hooks/useNotifications';
import { useChatConversations } from '../hooks/useChat';
import { Loader } from '../components/Loader';
import { AddMoneyModal } from '../components/AddMoneyModal';
import { PortalLayout } from '../components/PortalLayout';
import { 
  Grid,
  Search, 
  Calendar, 
  Wallet, 
  MessageSquare, 
  Bell,
  User,
  Briefcase, 
  CheckCircle2,
  Headphones,
  ClipboardList,
  Edit3,
  Target,
  Users,
  Award,
  CheckSquare,
  Plus
} from 'lucide-react';
const formatBookingDate = (dateStr?: string) => {
  if (!dateStr) return '';
  if (dateStr.includes('Today') || dateStr.includes('Yesterday')) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dateObj = new Date(y, m, d);
    if (!isNaN(dateObj.getTime())) {
      return dateObj.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    }
  }
  return dateStr;
};

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: bookingsData, isLoading: bookingsLoading } = useMyBookings();
  const { data: jobsData, isLoading: jobsLoading } = useMyJobs();
  const { data: unreadNotificationsCount } = useUnreadNotificationCount();
  const { data: conversationsData } = useChatConversations();
  const { data: allWorkers } = useWorkers();
  const [isAddMoneyModalOpen, setIsAddMoneyModalOpen] = useState(false);

  const messagesCount = Array.isArray(conversationsData) ? conversationsData.length : 0;
  const notificationCount = typeof unreadNotificationsCount === 'number' ? unreadNotificationsCount : 0;

  const customerName = user?.name || user?.full_name || (user?.email ? user.email.split('@')[0] : 'Vignesh');
  const walletBalance = user?.wallet_balance !== undefined ? user.wallet_balance : (user?.email?.includes('vignesh') ? 1450 : 0);

  const rawBookings = Array.isArray(bookingsData) ? bookingsData : (bookingsData as any)?.results || [];
  const rawJobs = Array.isArray(jobsData) ? jobsData : (jobsData as any)?.results || [];

  // Compute live statistics from real backend database data
  const activeBookings = rawBookings.filter((b: any) => b.status === 'upcoming' || b.status === 'in_progress' || b.status === 'confirmed');
  const activeBooking = activeBookings[0] || rawBookings[0] || null;
  const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
  const activeBookingWorker = activeBooking ? rawWorkersList.find((w: any) => 
    w.id === Number(activeBooking.worker) || 
    w.user?.id === Number(activeBooking.worker)
  ) : null;
  const activeBookingWorkerName = activeBookingWorker?.user?.name || activeBookingWorker?.user_name || activeBookingWorker?.name || activeBooking?.workerName || activeBooking?.worker_name || 'Assigned Expert';
  const activeBookingWorkerRating = activeBooking?.workerRating || activeBookingWorker?.rating;
  const completedBookings = rawBookings.filter((b: any) => b.status === 'completed');
  const pendingJobs = rawJobs.filter((j: any) => j.status === 'open' || j.status === 'pending');
  const totalSpent = completedBookings.reduce((acc: number, b: any) => {
    const p = parseFloat(String(b.price || b.amount || '0').replace(/[^0-9.]/g, ''));
    return acc + (isNaN(p) ? 0 : p);
  }, 0);

  const getServiceImage = (categoryName: string) => {
    const name = String(categoryName).toLowerCase();
    if (name.includes('plumb')) return 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=60';
    if (name.includes('elect')) return 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=60';
    if (name.includes('clean')) return 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=60';
    if (name.includes('paint')) return 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&q=80&w=60';
    return 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=60';
  };

  const getStepStyle = (stepNum: number, currentStatus: string) => {
    const isUpcoming = currentStatus === 'upcoming';
    const isInProgress = currentStatus === 'in_progress';
    const isCompleted = currentStatus === 'completed';

    let active = false;
    let done = false;

    if (stepNum === 1) {
      done = isInProgress || isCompleted;
      active = isUpcoming;
    } else if (stepNum === 2) {
      done = isCompleted;
      active = isInProgress;
    } else if (stepNum === 3) {
      done = false;
      active = isCompleted;
    } else if (stepNum === 4) {
      done = false;
      active = isCompleted;
    }

    if (done) {
      return {
        bg: '#16a34a',
        color: '#ffffff',
        labelColor: '#16a34a',
        content: '✓',
        fontWeight: 900
      };
    }
    if (active) {
      return {
        bg: '#008080',
        color: '#ffffff',
        labelColor: '#008080',
        content: String(stepNum),
        fontWeight: 900
      };
    }
    return {
      bg: '#e2e8f0',
      color: '#94a3b8',
      labelColor: '#94a3b8',
      content: String(stepNum),
      fontWeight: 600
    };
  };

  if (bookingsLoading || jobsLoading) return <Loader />;

  return (
    <PortalLayout role="customer">
          
          {/* 1. WELCOME HERO BANNER */}
          <div 
            style={{ 
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '20px', 
              padding: '28px 32px', 
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <h1 style={{ fontSize: '1.9rem', fontWeight: 800, margin: '0 0 6px 0', color: '#0f172a' }}>
                Welcome back, {customerName}! 👋
              </h1>
              <p style={{ color: '#64748b', fontSize: '0.92rem', margin: 0 }}>
                Here's what's happening with your services today.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', background: '#f8fafc', padding: '14px 24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Wallet Balance</span>
                <span style={{ fontSize: '1.55rem', fontWeight: 900, color: '#008080' }}>
                  ₹{Number(walletBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <button 
                  onClick={() => setIsAddMoneyModalOpen(true)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '6px', padding: '6px 14px', borderRadius: '8px', background: '#008080', color: '#ffffff', border: 'none', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}
                >
                  <Plus size={14} /> Add Money
                </button>
              </div>

              {/* 3D Wallet Icon Illustration */}
              <div 
                onClick={() => setIsAddMoneyModalOpen(true)}
                style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#e6f4f3', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                title="Click to Add Money"
              >
                <Wallet size={32} color="#008080" />
              </div>
            </div>
          </div>

          {/* 2. 4 METRIC STAT CARDS ROW (ALL CLICKABLE WITH WORKING BUTTONS) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            
            {/* Stat 1: Active Bookings */}
            <div 
              onClick={() => navigate('/customer/bookings')}
              className="quick-action-hover-card"
              style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer' }}
            >
              <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calendar size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Active Bookings</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{activeBookings.length}</span>
                <span style={{ fontSize: '0.72rem', color: '#0284c7', fontWeight: 800, marginTop: '2px', display: 'block' }}>In Progress</span>
              </div>
            </div>

            {/* Stat 2: Completed Services */}
            <div 
              onClick={() => navigate('/customer/bookings')}
              className="quick-action-hover-card"
              style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer' }}
            >
              <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle2 size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Completed Services</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{completedBookings.length}</span>
                <span style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 800, marginTop: '2px', display: 'block' }}>This Month</span>
              </div>
            </div>

            {/* Stat 3: Pending Requests */}
            <div 
              onClick={() => navigate('/customer/jobs')}
              className="quick-action-hover-card"
              style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer' }}
            >
              <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#fff8e6', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Briefcase size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Pending Requests</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>{pendingJobs.length}</span>
                <span style={{ fontSize: '0.72rem', color: '#d97706', fontWeight: 800, marginTop: '2px', display: 'block' }}>Need Attention</span>
              </div>
            </div>

            {/* Stat 4: Total Spent */}
            <div 
              onClick={() => navigate('/customer/wallet')}
              className="quick-action-hover-card"
              style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', cursor: 'pointer' }}
            >
              <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Wallet size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'block' }}>Total Spent</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', display: 'block', lineHeight: 1.2 }}>₹{totalSpent.toLocaleString('en-IN')}</span>
                <span style={{ fontSize: '0.72rem', color: '#9333ea', fontWeight: 800, marginTop: '2px', display: 'block' }}>This Month</span>
              </div>
            </div>

          </div>

          {/* 3. MIDDLE ROW: CURRENT BOOKING (LEFT) + POST A JOB (RIGHT) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
            
            {/* CURRENT BOOKING CARD */}
            {activeBooking ? (
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Current Booking</h3>
                    {(() => {
                      const statusStyles: { [key: string]: { bg: string; color: string; label: string } } = {
                        completed: { bg: '#dcfce7', color: '#166534', label: 'COMPLETED' },
                        upcoming: { bg: '#fff8e6', color: '#d97706', label: 'UPCOMING' },
                        in_progress: { bg: '#e0f2fe', color: '#0369a1', label: 'IN PROGRESS' },
                        cancelled: { bg: '#fef2f2', color: '#dc2626', label: 'CANCELLED' }
                      };
                      const activeBadge = statusStyles[activeBooking.status] || { bg: '#f1f5f9', color: '#475569', label: String(activeBooking.status).toUpperCase() };
                      return (
                        <span style={{ background: activeBadge.bg, color: activeBadge.color, fontSize: '0.72rem', fontWeight: 900, padding: '3px 10px', borderRadius: '10px' }}>
                          {activeBadge.label}
                        </span>
                      );
                    })()}
                  </div>

                  <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                    <img 
                      src={getServiceImage(activeBooking.category_name || activeBooking.service_name || '')}
                      alt="Service"
                      style={{ width: '100px', height: '80px', borderRadius: '14px', objectFit: 'cover' }}
                    />

                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                        {activeBooking.service || activeBooking.service_name || 'Service Booking'}
                      </h4>
                      <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 10px 0' }}>
                        Worker: <strong style={{ color: '#0f172a' }}>{activeBookingWorkerName}</strong> {activeBookingWorkerRating && `★ ${activeBookingWorkerRating}`} &nbsp;•&nbsp; Booking ID: <span style={{ color: '#008080', fontWeight: 700 }}>{activeBooking.bookingId || activeBooking.booking_id}</span>
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem', color: '#475569' }}>
                        <span>📅 {formatBookingDate(activeBooking.date)} • {activeBooking.time_slot}</span>
                        <span>📍 {activeBooking.address}</span>
                        <strong style={{ color: '#0f172a', marginTop: '2px', display: 'block' }}>
                          {typeof activeBooking.price === 'string' && activeBooking.price.startsWith('₹') ? activeBooking.price : `₹${activeBooking.price}`}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* 4-STEP LIVE TRACKING STEPPER */}
                  <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '16px', marginBottom: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', textAlign: 'center' }}>
                      
                      {/* Step 1 */}
                      <div style={{ flex: 1, zIndex: 1 }}>
                        <div style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: getStepStyle(1, activeBooking.status).bg, 
                          color: getStepStyle(1, activeBooking.status).color, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          margin: '0 auto 4px auto', 
                          fontSize: '0.72rem', 
                          fontWeight: getStepStyle(1, activeBooking.status).fontWeight 
                        }}>
                          {getStepStyle(1, activeBooking.status).content}
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: getStepStyle(1, activeBooking.status).labelColor }}>Confirmed</span>
                      </div>

                      {/* Step 2 */}
                      <div style={{ flex: 1, zIndex: 1 }}>
                        <div style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: getStepStyle(2, activeBooking.status).bg, 
                          color: getStepStyle(2, activeBooking.status).color, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          margin: '0 auto 4px auto', 
                          fontSize: '0.72rem', 
                          fontWeight: getStepStyle(2, activeBooking.status).fontWeight 
                        }}>
                          {getStepStyle(2, activeBooking.status).content}
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: getStepStyle(2, activeBooking.status).labelColor }}>In Progress</span>
                      </div>

                      {/* Step 3 */}
                      <div style={{ flex: 1, zIndex: 1 }}>
                        <div style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: getStepStyle(3, activeBooking.status).bg, 
                          color: getStepStyle(3, activeBooking.status).color, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          margin: '0 auto 4px auto', 
                          fontSize: '0.72rem', 
                          fontWeight: getStepStyle(3, activeBooking.status).fontWeight 
                        }}>
                          {getStepStyle(3, activeBooking.status).content}
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: getStepStyle(3, activeBooking.status).labelColor }}>Completed</span>
                      </div>

                      {/* Step 4 */}
                      <div style={{ flex: 1, zIndex: 1 }}>
                        <div style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '50%', 
                          background: getStepStyle(4, activeBooking.status).bg, 
                          color: getStepStyle(4, activeBooking.status).color, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          margin: '0 auto 4px auto', 
                          fontSize: '0.72rem', 
                          fontWeight: getStepStyle(4, activeBooking.status).fontWeight 
                        }}>
                          {getStepStyle(4, activeBooking.status).content}
                        </div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: getStepStyle(4, activeBooking.status).labelColor }}>Review</span>
                      </div>

                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    className="btn btn-teal"
                    onClick={() => navigate('/customer/bookings')}
                    style={{ flex: 1, padding: '10px', fontSize: '0.85rem', fontWeight: 800, borderRadius: '10px' }}
                  >
                    Track Booking
                  </button>
                  <button 
                    className="btn btn-outline"
                    onClick={() => navigate(`/booking/${activeBooking.id}`)}
                    style={{ flex: 1, padding: '10px', fontSize: '0.85rem', fontWeight: 700, borderRadius: '10px', color: '#334155' }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', minHeight: '260px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  <Calendar size={28} />
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0' }}>No Active Bookings</h3>
                <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 20px 0', maxWidth: '280px' }}>
                  You don't have any service bookings in progress right now.
                </p>
                <button 
                  className="btn btn-teal"
                  onClick={() => navigate('/workers')}
                  style={{ padding: '10px 20px', fontSize: '0.85rem', fontWeight: 800, borderRadius: '10px' }}
                >
                  Book a Worker
                </button>
              </div>
            )}

            {/* POST A JOB PROMO CARD (MATCHING REFERENCE DESIGN) */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ClipboardList size={26} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>Post a Job</h3>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.4 }}>
                      Need help with a task? Post your job and get bids from verified workers.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.8rem', color: '#475569', margin: '18px 0 24px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Edit3 size={14} color="#008080" />
                    <span>Describe your job</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Target size={14} color="#008080" />
                    <span>Set your budget</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Users size={14} color="#008080" />
                    <span>Get bids from workers</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Award size={14} color="#008080" />
                    <span>Choose the best offer</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckSquare size={14} color="#008080" />
                    <span>Get the job done</span>
                  </div>
                </div>
              </div>

              <button 
                className="btn btn-teal w-full"
                onClick={() => navigate('/customer/jobs/create')}
                style={{ padding: '12px', fontSize: '0.9rem', fontWeight: 800, borderRadius: '10px' }}
              >
                Post a Job Now
              </button>
            </div>

          </div>

          {/* 4. RECENT BOOKINGS TABLE SECTION (MATCHING REFERENCE DATA & STYLING) */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Recent Bookings</h3>
              <Link to="/customer/bookings" style={{ color: '#008080', fontWeight: 800, textDecoration: 'none', fontSize: '0.85rem' }}>
                View All
              </Link>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <th style={{ padding: '12px' }}>SERVICE</th>
                    <th style={{ padding: '12px' }}>WORKER</th>
                    <th style={{ padding: '12px' }}>DATE & TIME</th>
                    <th style={{ padding: '12px' }}>STATUS</th>
                    <th style={{ padding: '12px' }}>AMOUNT</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {rawBookings.length > 0 ? (
                    rawBookings.slice(0, 5).map((booking: any, idx: number) => {
                      const statusStyles: { [key: string]: { bg: string; text: string } } = {
                        completed: { bg: '#dcfce7', text: '#166534' },
                        upcoming: { bg: '#fff8e6', text: '#d97706' },
                        in_progress: { bg: '#e0f2fe', text: '#0369a1' },
                        cancelled: { bg: '#fef2f2', text: '#dc2626' }
                      };
                      const currentStatusStyle = statusStyles[booking.status] || { bg: '#f1f5f9', text: '#475569' };
                      
                      const displayPrice = typeof booking.price === 'string' && booking.price.startsWith('₹') 
                        ? booking.price 
                        : `₹${booking.price}`;
                      
                      const dbWorker = rawWorkersList.find((w: any) => 
                        w.id === Number(booking.worker) || 
                        w.user?.id === Number(booking.worker)
                      );
                      const resolvedWorkerName = dbWorker?.user?.name || dbWorker?.user_name || dbWorker?.name || booking.workerName || booking.worker_name || 'Assigned Expert';
                      const resolvedWorkerRating = booking.workerRating || dbWorker?.rating;

                      return (
                        <tr key={booking.id || idx} style={{ borderBottom: idx === rawBookings.slice(0, 5).length - 1 ? 'none' : '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img 
                              src={getServiceImage(booking.category_name || booking.service_name || '')} 
                              alt="Service" 
                              style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} 
                            />
                            <span>{booking.service || booking.service_name || 'Service Booking'}</span>
                          </td>
                          <td style={{ padding: '14px 12px', color: '#334155', fontWeight: 700 }}>
                            {resolvedWorkerName} 
                            {resolvedWorkerRating && <span style={{ color: '#f59e0b', fontSize: '0.8rem', marginLeft: '4px' }}>★ {resolvedWorkerRating}</span>}
                          </td>
                          <td style={{ padding: '14px 12px', color: '#64748b', fontSize: '0.82rem' }}>
                            {formatBookingDate(booking.date)} • {booking.time_slot}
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
                              onClick={() => navigate(`/booking/${booking.id}`)}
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


      {/* Add Money Modal */}
      <AddMoneyModal
        isOpen={isAddMoneyModalOpen}
        onClose={() => setIsAddMoneyModalOpen(false)}
      />
    </PortalLayout>
  );
};

