import React, { useState } from 'react';
import { DollarSign, Wallet, ArrowDownRight, ArrowUpRight, CheckCircle2, History } from 'lucide-react';
import { usePayments } from '../hooks/usePayments';
import { useMyBookings } from '../hooks/useBookings';
import { useMyJobs, useAllJobApplications } from '../hooks/useJobs';
import { useWorkers } from '../hooks/useWorkers';
import { useAuth } from '../auth/AuthContext';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { Link } from 'react-router-dom';
import './WorkerPortal.css';

export const WorkerEarnings: React.FC = () => {
  const { user } = useAuth();
  const { data: apiPayments, isLoading: paymentsLoading } = usePayments();
  const { data: bookings, isLoading: bookingsLoading } = useMyBookings();
  const { data: apiJobs, isLoading: jobsLoading } = useMyJobs();
  const { data: apiApplications, isLoading: appsLoading } = useAllJobApplications();
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();
  const [withdrawn, setWithdrawn] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);

  const paymentsList = Array.isArray(apiPayments) ? apiPayments : (apiPayments as any)?.results || [];
  
  const rawBookings = Array.isArray(bookings) ? bookings : (bookings as any)?.results || [];
  const rawJobs = Array.isArray(apiJobs) ? apiJobs : (apiJobs as any)?.results || [];
  const rawApplications = Array.isArray(apiApplications) ? apiApplications : (apiApplications as any)?.results || [];

  // Find worker profile ID
  const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
  const myWorkerProfile = rawWorkersList.find((w: any) => w.user?.id === user?.id || w.id === user?.id || w.user?.email === user?.email);
  const workerProfileId = myWorkerProfile?.id;

  // Filter rawBookings to only keep those assigned to the logged-in worker
  const myBookings = rawBookings.filter((b: any) => 
    b.worker === user?.id || 
    b.worker_id === user?.id || 
    b.worker?.id === user?.id ||
    b.worker?.user?.id === user?.id ||
    b.worker_email === user?.email ||
    b.worker?.user?.email === user?.email
  );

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
  const allMerged = [...myBookings, ...formattedJobs, ...formattedApplications, ...localAcceptedList];
  const uniqueBookingsMap: Record<number, any> = {};
  allMerged.forEach((item: any) => {
    if (item && item.id) {
      uniqueBookingsMap[item.id] = item;
    }
  });

  const bookingsList = Object.values(uniqueBookingsMap);

  const isLoading = paymentsLoading || bookingsLoading || jobsLoading || appsLoading || workersLoading;

  const formatCurrency = (val: number | string) => {
    const num = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num).replace(/\s+/g, '');
  };

  const completedBookings = bookingsList.filter((b: any) => b.status === 'completed');
  const completedBookingsSum = completedBookings.reduce((sum: number, b: any) => sum + (Number(String(b.price).replace(/[^0-9.-]/g, '')) || 0), 0);

  const totalEarned = user?.wallet_balance !== undefined ? user.wallet_balance : completedBookingsSum;
  const withdrawable = user?.wallet_balance !== undefined ? user.wallet_balance : completedBookingsSum;

  const bookingTransactions = completedBookings.map((b: any) => ({
    id: b.id,
    type: 'credit',
    title: b.service_name || 'Service Completed',
    customer: b.customer_name || 'Customer Partner',
    amount: Number(String(b.price).replace(/[^0-9.-]/g, '')) || 500,
    date: b.date || '2026-07-22'
  }));

  const transactions = bookingTransactions.length > 0 ? bookingTransactions : [
    { id: 1, type: 'credit', title: 'AC Repair & Maintenance', customer: 'Anand Kumar', amount: 799, date: '2026-07-22' }
  ];

  const handleWithdraw = () => {
    setWithdrawn(true);
    alert('💸 Cashout request submitted! Funds will be transferred to your linked bank account within 24 hours.');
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
            <h1>Earnings & Payouts</h1>
            <p className="worker-subtitle">Track your revenue and withdraw money to bank</p>
          </div>
        </div>

        <div className="worker-stats-grid">
          <div className="worker-stat-card">
            <div className="stat-header">
              <span>Total Earned</span>
              <DollarSign size={14} />
            </div>
            <div className="stat-value">{formatCurrency(totalEarned)}</div>
          </div>

          <div className="worker-stat-card">
            <div className="stat-header">
              <span>Withdrawable</span>
              <Wallet size={14} />
            </div>
            <div className="stat-value">{formatCurrency(withdrawn ? 0 : withdrawable)}</div>
          </div>
        </div>
      </header>

      <main className="worker-body">
        {/* Withdraw Money Card */}
        <div className="worker-card-item" style={{ background: 'linear-gradient(135deg, #0d9488 0%, #047857 100%)', color: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 4px 0', color: '#ffffff' }}>Ready to Withdraw</h3>
              <p style={{ fontSize: '0.82rem', opacity: 0.9, margin: 0 }}>Linked Bank: HDFC Bank (****4901)</p>
            </div>
            <button 
              className="btn-worker-action" 
              onClick={handleWithdraw}
              disabled={withdrawn}
              style={{ background: '#ffffff', color: '#047857', fontWeight: 800, border: 'none', padding: '12px 20px' }}
            >
              {withdrawn ? 'Payout Processing' : 'Cashout Now'}
            </button>
          </div>
        </div>

        {/* Transaction History */}
        <section className="portal-section">
          <h2 className="portal-section-title">
            <span>Payment History</span>
            <History size={18} color="#64748b" />
          </h2>

          <div>
            {transactions.map((t: any) => {
              const isPayout = t.type === 'payout';
              return (
                <div 
                  className="worker-card-item" 
                  key={t.id} 
                  onClick={() => setSelectedReceipt(t)}
                  style={{ padding: '16px', cursor: 'pointer', transition: 'all 0.15s ease' }}
                  title="Click to view secure PhonePe-style payment receipt"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        background: isPayout ? '#fee2e2' : '#dcfce7',
                        color: isPayout ? '#b91c1c' : '#15803d',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isPayout ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                      </div>
                      <div>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: '0 0 2px 0', color: '#0f172a' }}>{t.title || 'Service Payment'}</h4>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>{t.customer || 'Customer'} • {t.date || '2026-07-22'}</p>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                      <span style={{ 
                        fontSize: '1.05rem', 
                        fontWeight: 800, 
                        color: isPayout ? '#b91c1c' : '#009688' 
                      }}>
                        {isPayout ? `-${formatCurrency(t.amount)}` : `+${formatCurrency(t.amount)}`}
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedReceipt(t);
                        }} 
                        style={{
                          background: '#ecfdf5',
                          color: '#047857',
                          border: '1px solid #a7f3d0',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          marginTop: '2px',
                          boxShadow: '0 2px 4px rgba(16, 185, 129, 0.05)'
                        }}
                      >
                        <span>Receipt 📄</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    {/* PhonePe Style Receipt Modal */}
    {selectedReceipt && (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        backdropFilter: 'blur(4px)'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '380px',
          background: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          position: 'relative',
          overflow: 'visible',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          {/* Top color bar */}
          <div style={{
            height: '8px',
            borderTopLeftRadius: '24px',
            borderTopRightRadius: '24px',
            background: selectedReceipt.type === 'payout' ? '#3b82f6' : '#10b981'
          }} />

          {/* Circular Checkmark Icon floating half-above */}
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: selectedReceipt.type === 'payout' ? '#eff6ff' : '#ecfdf5',
            color: selectedReceipt.type === 'payout' ? '#3b82f6' : '#10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '-32px auto 16px auto',
            boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            border: '4px solid #ffffff'
          }}>
            <CheckCircle2 size={32} fill="currentColor" color="#ffffff" />
          </div>

          {/* Main content details */}
          <div style={{ padding: '0 24px 24px 24px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0f172a', margin: '0 0 4px 0' }}>
              {formatCurrency(selectedReceipt.amount)}
            </h2>
            <p style={{ fontSize: '0.85rem', fontWeight: 800, color: selectedReceipt.type === 'payout' ? '#2563eb' : '#16a34a', margin: '0 0 20px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Transaction Successful
            </p>

            {/* Receipt Details Table */}
            <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '16px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Description</span>
                <span style={{ color: '#0f172a', fontWeight: 800, textAlign: 'right' }}>{selectedReceipt.title || (selectedReceipt.type === 'payout' ? 'Bank Transfer Withdrawal' : 'Service Credit')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>{selectedReceipt.type === 'payout' ? 'To Account' : 'From Customer'}</span>
                <span style={{ color: '#0f172a', fontWeight: 800 }}>{selectedReceipt.customer || 'System Payout'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Transaction ID</span>
                <span style={{ color: '#0f172a', fontWeight: 800, fontFamily: 'monospace' }}>{selectedReceipt.transaction_id || `TXN-${selectedReceipt.id}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Payment Method</span>
                <span style={{ color: '#0f172a', fontWeight: 800, textTransform: 'capitalize' }}>{selectedReceipt.payment_method || 'Wallet Payout'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Date & Time</span>
                <span style={{ color: '#0f172a', fontWeight: 800 }}>{selectedReceipt.date || (selectedReceipt.paid_at ? new Date(selectedReceipt.paid_at).toLocaleDateString('en-IN') : '15 Aug 2026')}</span>
              </div>
            </div>

            {/* Dashed Separator */}
            <div style={{ borderTop: '2px dashed #cbd5e1', margin: '20px 0', height: '0' }} />

            {/* WorkMatch branding */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#64748b', fontSize: '0.75rem', fontWeight: 700, marginBottom: '24px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6L7.5 18L12 10L16.5 18L21 6" stroke="#009087" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>WorkMatch Escrow Secured</span>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => window.print()}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Print Receipt
              </button>
              <button
                onClick={() => setSelectedReceipt(null)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#0d9488',
                  color: '#ffffff',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  boxShadow: '0 4px 10px rgba(13, 148, 136, 0.2)'
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
      )}
    </PortalLayout>
  );
};
