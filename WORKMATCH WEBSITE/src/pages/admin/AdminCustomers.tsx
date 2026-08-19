import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '../../components/AdminLayout';
import { useJobs } from '../../hooks/useJobs';
import { useMyBookings } from '../../hooks/useBookings';
import api from '../../api/api';
import { Loader } from '../../components/Loader';
import { ShieldAlert, Search, Eye, X } from 'lucide-react';
import './AdminPages.css';

export const AdminCustomers: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  // 1. Fetch Customers
  const { data: allCustomers, isLoading: customersLoading } = useQuery({
    queryKey: ['adminCustomersList'],
    queryFn: async () => {
      const res = await api.get('/contractors/profiles/');
      return Array.isArray(res.data) ? res.data : res.data?.results || [];
    }
  });

  // 2. Fetch Jobs and Bookings to display customer-specific history
  const { data: allJobs, isLoading: jobsLoading } = useJobs();
  const { data: allBookings, isLoading: bookingsLoading } = useMyBookings();

  const isLoading = customersLoading || jobsLoading || bookingsLoading;

  if (isLoading) return <Loader />;

  const customers = Array.isArray(allCustomers) ? allCustomers : [];
  const jobs = Array.isArray(allJobs) ? allJobs : (allJobs as any)?.results || [];
  const bookings = Array.isArray(allBookings) ? allBookings : (allBookings as any)?.results || [];

  // Filter customers by search query
  const filteredCustomers = customers.filter((c: any) => {
    const name = (c.user_name || c.user?.name || '').toLowerCase();
    const company = (c.company_name || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || company.includes(query);
  });

  // Details for selected customer
  const customerJobs = selectedCustomer 
    ? jobs.filter((j: any) => j.contractor === selectedCustomer.user || j.contractor_id === selectedCustomer.user || j.contractor?.id === selectedCustomer.user)
    : [];

  const customerBookings = selectedCustomer 
    ? bookings.filter((b: any) => b.customer === selectedCustomer.user || b.customer_id === selectedCustomer.user || b.customer?.id === selectedCustomer.user)
    : [];

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Customer Accounts Directory
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          View registered customer user profiles, posted job tenders, bookings, and monitor account statuses.
        </p>
      </div>

      <div className="admin-details-grid">
        {/* Customers Table Column */}
        <div className="admin-table-container" style={{ margin: 0 }}>
          <div className="admin-table-actions">
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search by name or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
              Found {filteredCustomers.length} Customers
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Company Name</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((cust: any) => (
                <tr 
                  key={cust.id} 
                  style={{ 
                    cursor: 'pointer',
                    background: selectedCustomer?.id === cust.id ? '#f1f5f9' : 'transparent' 
                  }}
                  onClick={() => setSelectedCustomer(cust)}
                >
                  <td style={{ fontWeight: 800 }}>#CUST-{cust.id}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{cust.user_name || 'Customer Partner'}</td>
                  <td>{cust.user_email || 'No email available'}</td>
                  <td>{cust.company_name || 'Individual'}</td>
                  <td style={{ fontWeight: 800, color: '#eab308' }}>★ {cust.rating || '5.0'}</td>
                  <td>
                    <button 
                      style={{ 
                        background: 'transparent', 
                        border: 'none', 
                        cursor: 'pointer',
                        color: '#0d9488',
                        padding: '4px'
                      }}
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Customer Details Side Panel */}
        <div className="admin-panel">
          {selectedCustomer ? (
            <div>
              <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 className="admin-widget-title">Customer Card</h3>
                <button 
                  onClick={() => setSelectedCustomer(null)}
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
                  Modifying account active/ban status is restricted in REST. Update directly via the{' '}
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
                  <span className="admin-info-value">{selectedCustomer.user_name || 'Customer Partner'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Email Address</span>
                  <span className="admin-info-value">{selectedCustomer.user_email}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Company Name</span>
                  <span className="admin-info-value">{selectedCustomer.company_name || 'Individual'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Office Address</span>
                  <span className="admin-info-value">{selectedCustomer.office_address || 'Not Provided'}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Escrow Wallet Balance</span>
                  <span className="admin-info-value" style={{ color: '#0d9488', fontWeight: 900 }}>
                    ₹{Number(selectedCustomer.wallet_balance || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* History stats */}
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#334155', margin: '0 0 10px 0' }}>
                  Platform Operations Summary
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Posted Tenders:</span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{customerJobs.length} Jobs</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>Total Bookings:</span>
                    <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{customerBookings.length} Bookings</strong>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px 0' }}>
              <Eye size={32} style={{ marginBottom: '12px', color: '#cbd5e1' }} />
              <span>Select a customer account to view complete profile and transaction data.</span>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
