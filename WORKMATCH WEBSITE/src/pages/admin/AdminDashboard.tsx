import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '../../components/AdminLayout';
import { useWorkers } from '../../hooks/useWorkers';
import { useJobs } from '../../hooks/useJobs';
import { useMyBookings } from '../../hooks/useBookings';
import { usePayments } from '../../hooks/usePayments';
import { useNotifications } from '../../hooks/useNotifications';
import api from '../../api/api';
import { Loader } from '../../components/Loader';
import { 
  Users, 
  Wrench, 
  Briefcase, 
  Calendar, 
  CreditCard,
  Bell,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './AdminPages.css';

export const AdminDashboard: React.FC = () => {
  // 1. Fetch data from all entities
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();
  const { data: allJobs, isLoading: jobsLoading } = useJobs();
  const { data: allBookings, isLoading: bookingsLoading } = useMyBookings();
  const { data: allPayments, isLoading: paymentsLoading } = usePayments();
  const { data: notifications, isLoading: notifsLoading } = useNotifications();

  // Fetch Customers directly via Axios in a query
  const { data: allCustomers, isLoading: customersLoading } = useQuery({
    queryKey: ['adminCustomers'],
    queryFn: async () => {
      const res = await api.get('/contractors/profiles/');
      return Array.isArray(res.data) ? res.data : res.data?.results || [];
    }
  });

  const isLoading = workersLoading || jobsLoading || bookingsLoading || paymentsLoading || notifsLoading || customersLoading;

  if (isLoading) return <Loader />;

  // 2. Format lists
  const workers = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
  const customers = Array.isArray(allCustomers) ? allCustomers : [];
  const jobs = Array.isArray(allJobs) ? allJobs : (allJobs as any)?.results || [];
  const bookings = Array.isArray(allBookings) ? allBookings : (allBookings as any)?.results || [];
  const payments = Array.isArray(allPayments) ? allPayments : (allPayments as any)?.results || [];
  const recentNotifs = Array.isArray(notifications) ? notifications.slice(0, 5) : [];

  // Calculate statistics
  const totalCustomers = customers.length;
  const totalWorkers = workers.length;
  const totalJobs = jobs.length;
  const activeBookings = bookings.filter((b: any) => b.status === 'upcoming' || b.status === 'in_progress' || b.status === 'confirmed').length;
  
  const escrowVolume = payments.reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val).replace(/\s+/g, '');
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          System Overview Dashboard
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor live platform metrics, database records, and transaction streams in real-time.
        </p>
      </div>

      {/* METRICS GRID */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div>
            <div className="admin-stat-title">Total Customers</div>
            <div className="admin-stat-value">{totalCustomers}</div>
          </div>
          <div className="admin-stat-icon customers">
            <Users size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <div className="admin-stat-title">Total Workers</div>
            <div className="admin-stat-value">{totalWorkers}</div>
          </div>
          <div className="admin-stat-icon workers">
            <Wrench size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <div className="admin-stat-title">Job Tenders</div>
            <div className="admin-stat-value">{totalJobs}</div>
          </div>
          <div className="admin-stat-icon jobs">
            <Briefcase size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <div className="admin-stat-title">Active Orders</div>
            <div className="admin-stat-value">{activeBookings}</div>
          </div>
          <div className="admin-stat-icon bookings">
            <Calendar size={22} />
          </div>
        </div>

        <div className="admin-stat-card">
          <div>
            <div className="admin-stat-title">Escrow Vol.</div>
            <div className="admin-stat-value">{formatCurrency(escrowVolume)}</div>
          </div>
          <div className="admin-stat-icon payments">
            <CreditCard size={22} />
          </div>
        </div>
      </div>

      {/* RECENT RECORDS */}
      <div className="admin-row-grid">
        {/* Recent Payments stream */}
        <div className="admin-widget">
          <div className="admin-widget-header">
            <h3 className="admin-widget-title">Financial Transaction Feed</h3>
            <Link to="/admin/payments" style={{ fontSize: '0.8rem', color: '#0d9488', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View Ledger</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          
          {payments.length > 0 ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Txn ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.slice(0, 5).map((pay: any) => (
                  <tr key={pay.id}>
                    <td style={{ fontWeight: 800 }}>#{pay.transaction_id || `TXN-${pay.id}`}</td>
                    <td style={{ fontWeight: 700, color: '#0f172a' }}>{formatCurrency(Number(pay.amount))}</td>
                    <td>
                      <span className={`admin-status-pill ${pay.payment_status || 'pending'}`}>
                        {pay.payment_status || 'Pending'}
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                      {pay.paid_at ? new Date(pay.paid_at).toLocaleDateString() : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '30px 0', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
              No payments processed on the platform yet.
            </div>
          )}
        </div>

        {/* System Activity Alerts */}
        <div className="admin-widget">
          <div className="admin-widget-header">
            <h3 className="admin-widget-title">Live System Signals</h3>
            <Link to="/admin/notifications" style={{ fontSize: '0.8rem', color: '#0d9488', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentNotifs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {recentNotifs.map((notif: any) => (
                <div key={notif.id} style={{ display: 'flex', gap: '12px', background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <div style={{ color: '#0d9488', marginTop: '2px' }}>
                    <Bell size={16} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.85rem', color: '#0f172a', display: 'block', marginBottom: '2px' }}>
                      {notif.title || 'System Notification'}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: '#475569', display: 'block', lineHeight: '1.3' }}>
                      {notif.message}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginTop: '4px', fontWeight: 600 }}>
                      {notif.created_at ? new Date(notif.created_at).toLocaleTimeString() : 'Recently'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '30px 0', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
              No recent notifications generated.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
