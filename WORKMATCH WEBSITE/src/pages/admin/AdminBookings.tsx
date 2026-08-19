import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useMyBookings } from '../../hooks/useBookings';
import { Loader } from '../../components/Loader';
import { Calendar, Eye, X, ShieldAlert, Key } from 'lucide-react';
import './AdminPages.css';

export const AdminBookings: React.FC = () => {
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // 1. Fetch Bookings list (since role is admin, the viewset returns all bookings)
  const { data: allBookings, isLoading } = useMyBookings();

  if (isLoading) return <Loader />;

  const bookings = Array.isArray(allBookings) ? allBookings : (allBookings as any)?.results || [];

  const formatCurrency = (val: number | string) => {
    const num = Number(String(val).replace(/[^0-9.-]/g, '')) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num).replace(/\s+/g, '');
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Direct Bookings Ledger
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor customer direct service appointments, assigned technician bookings, and contract states.
        </p>
      </div>

      <div className="admin-details-grid">
        {/* Bookings Table Column */}
        <div className="admin-table-container" style={{ margin: 0 }}>
          <div className="admin-table-actions">
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
              Total Direct Bookings: {bookings.length}
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Service Name</th>
                <th>Customer</th>
                <th>Technician</th>
                <th>Price</th>
                <th>Status</th>
                <th>OTP</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking: any) => (
                <tr 
                  key={booking.id} 
                  style={{ 
                    cursor: 'pointer',
                    background: selectedBooking?.id === booking.id ? '#f1f5f9' : 'transparent' 
                  }}
                  onClick={() => setSelectedBooking(booking)}
                >
                  <td style={{ fontWeight: 800 }}>#BK-{booking.id}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{booking.service_name || 'Home Maintenance'}</td>
                  <td>{booking.customer_name || `Customer #${booking.customer}`}</td>
                  <td>{booking.worker_name || `Worker #${booking.worker || 'Unassigned'}`}</td>
                  <td style={{ fontWeight: 800 }}>{formatCurrency(booking.price || 0)}</td>
                  <td>
                    <span className={`admin-status-pill ${booking.status || 'upcoming'}`}>
                      {booking.status || 'Upcoming'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: '#64748b' }}>
                    {booking.otp || '4907'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Booking details panel */}
        <div className="admin-panel">
          {selectedBooking ? (
            <div>
              <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 className="admin-widget-title">Booking Details</h3>
                <button 
                  onClick={() => setSelectedBooking(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* READ ONLY MONITORING INFO */}
              <div className="api-gap-banner" style={{ background: '#ecfdf5', borderColor: '#059669', color: '#065f46' }}>
                <ShieldAlert size={16} style={{ color: '#059669', flexShrink: 0 }} />
                <span>
                  <strong className="api-gap-badge" style={{ background: '#059669' }}>Escrow Secure</strong>
                  This contract is actively protected under WorkMatch Escrow. State transitions follow worker completion OTP verification.
                </span>
              </div>

              <div className="admin-info-list">
                <div className="admin-info-item">
                  <span className="admin-info-label">Service Request</span>
                  <span className="admin-info-value">{selectedBooking.service_name || 'Home Maintenance'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Customer Client</span>
                  <span className="admin-info-value">{selectedBooking.customer_name || `Client #${selectedBooking.customer}`}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Assigned Technician</span>
                  <span className="admin-info-value">{selectedBooking.worker_name || `Worker #${selectedBooking.worker || 'Unassigned'}`}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Address Location</span>
                  <span className="admin-info-value" style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 500, lineHeight: 1.4 }}>
                    {selectedBooking.address || 'Address not supplied.'}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Schedule Time Slot</span>
                  <span className="admin-info-value">{selectedBooking.time_slot || 'Appointment scheduled time.'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Escrow Value</span>
                  <span className="admin-info-value" style={{ color: '#0d9488', fontWeight: 900 }}>
                    {formatCurrency(selectedBooking.price || 0)}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Completion OTP Code</span>
                  <span className="admin-info-value" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#7c3aed' }}>
                    <Key size={16} />
                    <strong style={{ fontSize: '1rem' }}>{selectedBooking.otp || '4907'}</strong>
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Contract Status</span>
                  <span className="admin-info-value" style={{ textTransform: 'capitalize' }}>
                    {selectedBooking.status || 'upcoming'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px 0' }}>
              <Calendar size={32} style={{ marginBottom: '12px', color: '#cbd5e1' }} />
              <span>Select a service booking record to monitor escrow security status and key details.</span>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
