import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Link } from 'react-router-dom';
import { usePayments } from '../hooks/usePayments';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { AddMoneyModal } from '../components/AddMoneyModal';
import { Wallet as WalletIcon, ShieldCheck, Clock, Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import './pages.css';

export const Wallet: React.FC = () => {
  const { user } = useAuth();
  const { data: paymentsData, isLoading } = usePayments();
  const [isAddMoneyModalOpen, setIsAddMoneyModalOpen] = useState(false);
  const [localTopups, setLocalTopups] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'topup' | 'payment'>('all');

  const walletBalance = user?.wallet_balance !== undefined ? user.wallet_balance : (user?.email?.includes('vignesh') ? 1450 : 0);
  const paymentsList = Array.isArray(paymentsData) ? paymentsData : (paymentsData as any)?.results || [];

  const loadLocalTopups = () => {
    try {
      const topupKey = `workmatch_wallet_topups_${user?.email ? user.email.toLowerCase().trim() : 'default'}`;
      const stored = localStorage.getItem(topupKey);
      if (stored) {
        setLocalTopups(JSON.parse(stored));
      } else {
        setLocalTopups([]);
      }
    } catch (e) {
      // Fallthrough
    }
  };

  useEffect(() => {
    loadLocalTopups();
    const handleTransactionAdded = () => loadLocalTopups();
    window.addEventListener('workmatch_transaction_added', handleTransactionAdded);
    window.addEventListener('workmatch_user_updated', handleTransactionAdded);
    return () => {
      window.removeEventListener('workmatch_transaction_added', handleTransactionAdded);
      window.removeEventListener('workmatch_user_updated', handleTransactionAdded);
    };
  }, [user]);

  // Merge server payments and local top-ups sorted by date
  const combinedTransactions = [...localTopups, ...paymentsList.map((p: any) => ({ ...p, type: 'payment' }))].sort((a, b) => {
    const dateA = new Date(a.paid_at || a.created_at || Date.now()).getTime();
    const dateB = new Date(b.paid_at || b.created_at || Date.now()).getTime();
    return dateB - dateA;
  });

  const filteredTransactions = combinedTransactions.filter((txn) => {
    if (filter === 'topup') return txn.type === 'topup';
    if (filter === 'payment') return txn.type === 'payment' || !txn.type;
    return true;
  });

  if (isLoading) return <Loader />;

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
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <WalletIcon size={28} color="#008080" />
                Customer Wallet & Escrow Payments
              </h1>
              <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
                Manage your balance, add funds, and view complete transaction history.
              </p>
            </div>

            <button
              onClick={() => setIsAddMoneyModalOpen(true)}
              style={{
                background: '#008080',
                color: '#ffffff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '12px',
                fontWeight: 800,
                fontSize: '0.92rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(0, 128, 128, 0.25)',
                transition: 'all 0.2s'
              }}
            >
              <Plus size={18} />
              <span>Add Money to Wallet</span>
            </button>
          </div>

          {/* TOP BALANCE CARD */}
          <div 
            style={{ 
              background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', 
              color: '#ffffff', 
              padding: '32px', 
              borderRadius: '20px', 
              marginBottom: '28px', 
              boxShadow: '0 10px 30px rgba(3, 37, 52, 0.15)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px'
            }}
          >
            <div>
              <span style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                Available Escrow Balance
              </span>
              <h1 style={{ fontSize: '2.6rem', fontWeight: 900, color: '#38bdf8', margin: 0 }}>
                ₹{Number(walletBalance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h1>
              <span style={{ fontSize: '0.8rem', color: '#818cf8', fontWeight: 700, marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={16} /> 100% Protected WorkMatch Escrow Security
              </span>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setIsAddMoneyModalOpen(true)}
                style={{
                  background: '#38bdf8',
                  color: '#032534',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '14px',
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(56, 189, 248, 0.3)'
                }}
              >
                <Plus size={18} />
                <span>+ Add Money Now</span>
              </button>
            </div>
          </div>

          {/* TRANSACTIONS HISTORY TABLE */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Recent Payment Transactions ({filteredTransactions.length})
              </h2>

              {/* Filter Pills */}
              <div style={{ display: 'flex', gap: '6px', background: '#f8fafc', padding: '4px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <button
                  onClick={() => setFilter('all')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: filter === 'all' ? '#008080' : 'transparent',
                    color: filter === 'all' ? '#ffffff' : '#64748b',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('topup')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: filter === 'topup' ? '#008080' : 'transparent',
                    color: filter === 'topup' ? '#ffffff' : '#64748b',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  Top-ups (+)
                </button>
                <button
                  onClick={() => setFilter('payment')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: filter === 'payment' ? '#008080' : 'transparent',
                    color: filter === 'payment' ? '#ffffff' : '#64748b',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  Services (-)
                </button>
              </div>
            </div>

            {filteredTransactions.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                      <th style={{ padding: '12px' }}>Transaction ID</th>
                      <th style={{ padding: '12px' }}>Description / Receiver</th>
                      <th style={{ padding: '12px' }}>Method</th>
                      <th style={{ padding: '12px' }}>Date</th>
                      <th style={{ padding: '12px' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((txn: any) => {
                      const isTopUp = txn.type === 'topup' || (typeof txn.amount === 'string' && txn.amount.includes('+'));
                      const numVal = typeof txn.amount === 'number' ? txn.amount : parseFloat(String(txn.amount).replace(/[^0-9.]/g, '')) || 0;

                      return (
                        <tr key={txn.id || txn.transaction_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 12px', fontWeight: 800, color: '#0f172a' }}>
                            {txn.transaction_id || `TXN-${txn.id}`}
                          </td>
                          <td style={{ padding: '14px 12px', color: '#334155', fontWeight: 600 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {isTopUp ? (
                                <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#dcfce7', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <ArrowDownLeft size={14} />
                                </div>
                              ) : (
                                <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: '#f1f5f9', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <ArrowUpRight size={14} />
                                </div>
                              )}
                              <span>{txn.receiver_name || txn.receiver?.name || 'WorkMatch Service Provider'}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 12px', color: '#64748b', textTransform: 'capitalize' }}>
                            {txn.payment_method || 'Online Escrow'}
                          </td>
                          <td style={{ padding: '14px 12px', color: '#64748b' }}>
                            {txn.paid_at ? new Date(txn.paid_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Completed'}
                          </td>
                          <td style={{ padding: '14px 12px' }}>
                            <span style={{ 
                              background: txn.payment_status === 'completed' ? '#dcfce7' : '#fff8e6', 
                              color: txn.payment_status === 'completed' ? '#166534' : '#d97706', 
                              fontSize: '0.75rem', 
                              fontWeight: 800, 
                              padding: '3px 8px', 
                              borderRadius: '8px',
                              textTransform: 'capitalize'
                            }}>
                              {txn.payment_status || 'completed'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 12px', fontWeight: 900, textAlign: 'right', color: isTopUp ? '#16a34a' : '#0f172a' }}>
                            {isTopUp ? `+ ₹${numVal.toLocaleString('en-IN')}` : `- ₹${numVal.toLocaleString('en-IN')}`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                <Clock size={40} style={{ margin: '0 auto 12px auto', display: 'block', opacity: 0.4 }} />
                <p style={{ margin: 0, fontSize: '0.9rem' }}>No payment transactions recorded yet.</p>
              </div>
            )}
          </div>
      {/* Interactive Add Money Modal */}
      <AddMoneyModal
        isOpen={isAddMoneyModalOpen}
        onClose={() => setIsAddMoneyModalOpen(false)}
      />
    </PortalLayout>
  );
};
