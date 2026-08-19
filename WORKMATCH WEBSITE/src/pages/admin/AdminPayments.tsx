import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { usePayments } from '../../hooks/usePayments';
import { Loader } from '../../components/Loader';
import { CreditCard, Eye, X, ShieldCheck } from 'lucide-react';
import './AdminPages.css';

export const AdminPayments: React.FC = () => {
  const [selectedPayment, setSelectedPayment] = useState<any | null>(null);

  // 1. Fetch payments list (since role is admin, the viewset returns all transaction entries)
  const { data: allPayments, isLoading } = usePayments();

  if (isLoading) return <Loader />;

  const payments = Array.isArray(allPayments) ? allPayments : (allPayments as any)?.results || [];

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
          Escrow & Financial Ledger
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor system escrow balances, credit/debit transaction streams, and payout operations (Read-Only).
        </p>
      </div>

      <div className="admin-details-grid">
        {/* Payments Table Column */}
        <div className="admin-table-container" style={{ margin: 0 }}>
          <div className="admin-table-actions">
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
              Total Ledger Records: {payments.length}
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Payer</th>
                <th>Payee</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Method</th>
                <th>Paid Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((pay: any) => (
                <tr 
                  key={pay.id} 
                  style={{ 
                    cursor: 'pointer',
                    background: selectedPayment?.id === pay.id ? '#f1f5f9' : 'transparent' 
                  }}
                  onClick={() => setSelectedPayment(pay)}
                >
                  <td style={{ fontWeight: 800 }}>#{pay.transaction_id || `TXN-${pay.id}`}</td>
                  <td>{pay.payer_name || `Client #${pay.payer}`}</td>
                  <td>{pay.receiver_name || `Worker #${pay.receiver || 'Unassigned'}`}</td>
                  <td style={{ fontWeight: 800, color: '#0f172a' }}>{formatCurrency(pay.amount || 0)}</td>
                  <td>
                    <span className={`admin-status-pill ${pay.payment_status || 'completed'}`}>
                      {pay.payment_status || 'Completed'}
                    </span>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{pay.payment_method || 'Online Escrow'}</td>
                  <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                    {pay.paid_at ? new Date(pay.paid_at).toLocaleDateString() : 'Pending'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Payment details panel */}
        <div className="admin-panel">
          {selectedPayment ? (
            <div>
              <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 className="admin-widget-title">Transaction Receipt</h3>
                <button 
                  onClick={() => setSelectedPayment(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* READ ONLY INFORMATION BANNER */}
              <div className="api-gap-banner" style={{ background: '#e0f2fe', borderColor: '#0284c7', color: '#0369a1' }}>
                <ShieldCheck size={16} style={{ color: '#0284c7', flexShrink: 0 }} />
                <span>
                  <strong className="api-gap-badge" style={{ background: '#0284c7' }}>Ledger Record</strong>
                  This financial transaction is archived. Directly modifying ledger balances or wallet escrow is disabled for data integrity.
                </span>
              </div>

              <div className="admin-info-list">
                <div className="admin-info-item">
                  <span className="admin-info-label">Transaction Reference</span>
                  <span className="admin-info-value" style={{ letterSpacing: '0.5px' }}>
                    #{selectedPayment.transaction_id || `TXN-${selectedPayment.id}`}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Payer Account</span>
                  <span className="admin-info-value">{selectedPayment.payer_name || `Client Account #${selectedPayment.payer}`}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Payee Account</span>
                  <span className="admin-info-value">{selectedPayment.receiver_name || `Worker Account #${selectedPayment.receiver || 'Unassigned'}`}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Transfer Payout Amount</span>
                  <span className="admin-info-value" style={{ color: '#0d9488', fontSize: '1.25rem', fontWeight: 900 }}>
                    {formatCurrency(selectedPayment.amount || 0)}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Payment Channel Method</span>
                  <span className="admin-info-value" style={{ textTransform: 'capitalize' }}>
                    {selectedPayment.payment_method || 'Online Escrow'}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Timestamp Date</span>
                  <span className="admin-info-value">
                    {selectedPayment.paid_at ? new Date(selectedPayment.paid_at).toLocaleString() : 'Pending'}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Settlement Status</span>
                  <span className="admin-info-value" style={{ textTransform: 'uppercase', fontWeight: 800 }}>
                    {selectedPayment.payment_status || 'completed'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px 0' }}>
              <CreditCard size={32} style={{ marginBottom: '12px', color: '#cbd5e1' }} />
              <span>Select a ledger entry to view transaction properties, payers, and escrow references.</span>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
