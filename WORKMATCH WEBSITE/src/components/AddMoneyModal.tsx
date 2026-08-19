import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { 
  X, 
  Wallet, 
  CreditCard, 
  QrCode, 
  Building2, 
  CheckCircle2, 
  ArrowRight,
  Lock
} from 'lucide-react';

type AddMoneyModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (addedAmount: number) => void;
};

export const AddMoneyModal: React.FC<AddMoneyModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user, updateWalletBalance } = useAuth();
  
  const [amount, setAmount] = useState<number | string>(1000);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('vignesh@upi');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [addedAmount, setAddedAmount] = useState(0);

  if (!isOpen) return null;

  const currentBalance = user?.wallet_balance !== undefined ? user.wallet_balance : (user?.email?.includes('vignesh') ? 1450 : 0);
  const numAmount = typeof amount === 'number' ? amount : parseFloat(amount) || 0;

  const handleAddMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount < 100) {
      alert('Minimum top-up amount is ₹100.');
      return;
    }
    if (numAmount > 100000) {
      alert('Maximum top-up amount per transaction is ₹1,00,000.');
      return;
    }

    setIsProcessing(true);

    // Simulate 1.2s instant escrow payment gateway delay
    setTimeout(async () => {
      try {
        await updateWalletBalance(numAmount);
        
        // Save new transaction to local storage so Wallet page picks it up immediately
        const newTransaction = {
          id: Date.now(),
          transaction_id: `TXN-TOPUP-${Math.floor(100000 + Math.random() * 900000)}`,
          receiver_name: 'WorkMatch Wallet Top-up',
          payment_method: paymentMethod === 'upi' ? 'UPI / GPay' : paymentMethod === 'card' ? 'Credit/Debit Card' : 'Net Banking',
          paid_at: new Date().toISOString(),
          payment_status: 'completed',
          amount: numAmount,
          type: 'topup'
        };

        const topupKey = `workmatch_wallet_topups_${user?.email ? user.email.toLowerCase().trim() : 'default'}`;
        const existingTopups = JSON.parse(localStorage.getItem(topupKey) || '[]');
        localStorage.setItem(topupKey, JSON.stringify([newTransaction, ...existingTopups]));
        window.dispatchEvent(new Event('workmatch_transaction_added'));

        setAddedAmount(numAmount);
        setIsProcessing(false);
        setIsSuccess(true);
        if (onSuccess) onSuccess(numAmount);
      } catch (err) {
        setIsProcessing(false);
        alert('Payment processing failed. Please try again.');
      }
    }, 1200);
  };

  const handleClose = () => {
    setIsSuccess(false);
    setIsProcessing(false);
    onClose();
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={handleClose}
    >
      <div 
        style={{
          background: '#ffffff',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '520px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          animation: 'fadeInUp 0.25s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div 
          style={{
            background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)',
            color: '#ffffff',
            padding: '24px 28px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <Wallet size={16} /> WorkMatch Escrow Wallet
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '4px 0 0 0', color: '#ffffff' }}>
              Add Money to Wallet
            </h2>
          </div>

          <button
            onClick={handleClose}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        {isSuccess ? (
          <div style={{ padding: '40px 28px', textAlign: 'center' }}>
            <div 
              style={{ 
                width: '72px', 
                height: '72px', 
                borderRadius: '50%', 
                background: '#dcfce7', 
                color: '#166534', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 20px auto',
                boxShadow: '0 8px 20px rgba(22, 101, 52, 0.15)'
              }}
            >
              <CheckCircle2 size={42} />
            </div>

            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>
              ₹{addedAmount.toLocaleString('en-IN')} Added Successfully!
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 24px 0', lineHeight: 1.5 }}>
              Your WorkMatch Escrow Wallet balance has been updated in real-time.
            </p>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '18px', marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem' }}>
                <span style={{ color: '#64748b' }}>New Wallet Balance:</span>
                <strong style={{ color: '#008080', fontSize: '1.1rem', fontWeight: 900 }}>
                  ₹{(currentBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#64748b' }}>
                <span>Transaction Status:</span>
                <span style={{ color: '#16a34a', fontWeight: 800 }}>● Instant Verified</span>
              </div>
            </div>

            <button
              onClick={handleClose}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                background: '#008080',
                color: '#ffffff',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.95rem',
                cursor: 'pointer'
              }}
            >
              Done & Return to Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleAddMoney} style={{ padding: '28px' }}>
            
            {/* Balance Banner */}
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
              <span style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 600 }}>Current Balance:</span>
              <strong style={{ fontSize: '1.2rem', fontWeight: 900, color: '#15803d' }}>
                ₹{Number(currentBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </strong>
            </div>

            {/* Quick Presets */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>
                Select Top-Up Amount (₹)
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '12px' }}>
                {[500, 1000, 2000, 5000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    style={{
                      padding: '10px 4px',
                      borderRadius: '10px',
                      border: numAmount === preset ? '2px solid #008080' : '1px solid #cbd5e1',
                      background: numAmount === preset ? '#e6f4f3' : '#ffffff',
                      color: numAmount === preset ? '#008080' : '#334155',
                      fontWeight: 800,
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                  >
                    +₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              {/* Custom Input */}
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontWeight: 800, color: '#64748b', fontSize: '1.1rem' }}>₹</span>
                <input
                  type="number"
                  min="100"
                  max="100000"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter custom amount"
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 36px',
                    borderRadius: '12px',
                    border: '1px solid #cbd5e1',
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    color: '#0f172a'
                  }}
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '10px' }}>
                Payment Method
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: '12px',
                    border: paymentMethod === 'upi' ? '2px solid #008080' : '1px solid #e2e8f0',
                    background: paymentMethod === 'upi' ? '#f0fdfa' : '#ffffff',
                    color: paymentMethod === 'upi' ? '#008080' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  <QrCode size={20} />
                  <span>UPI / GPay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: '12px',
                    border: paymentMethod === 'card' ? '2px solid #008080' : '1px solid #e2e8f0',
                    background: paymentMethod === 'card' ? '#f0fdfa' : '#ffffff',
                    color: paymentMethod === 'card' ? '#008080' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  <CreditCard size={20} />
                  <span>Debit / Credit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '12px 8px',
                    borderRadius: '12px',
                    border: paymentMethod === 'netbanking' ? '2px solid #008080' : '1px solid #e2e8f0',
                    background: paymentMethod === 'netbanking' ? '#f0fdfa' : '#ffffff',
                    color: paymentMethod === 'netbanking' ? '#008080' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  <Building2 size={20} />
                  <span>Net Banking</span>
                </button>
              </div>

              {/* Method Details Input */}
              {paymentMethod === 'upi' && (
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <label style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                    UPI VPA ID / Mobile Number
                  </label>
                  <input 
                    type="text" 
                    value={upiId} 
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@upi or 9876543210@paytm"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}
                  />
                </div>
              )}

              {paymentMethod === 'card' && (
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '2px' }}>Card Number</label>
                    <input type="text" placeholder="4532 •••• •••• 8892" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '2px' }}>Expiry</label>
                      <input type="text" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '2px' }}>CVV</label>
                      <input type="password" placeholder="•••" maxLength={4} value={cvv} onChange={(e) => setCvv(e.target.value)} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }} />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <label style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Select Bank</label>
                  <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.88rem' }}>
                    <option>HDFC Bank</option>
                    <option>State Bank of India (SBI)</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}
            </div>

            {/* Security Guarantee */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.78rem', marginBottom: '22px' }}>
              <Lock size={14} color="#16a34a" />
              <span>128-bit Encrypted Escrow. Money is 100% protected until service approval.</span>
            </div>

            {/* Action Buttons */}
            <button
              type="submit"
              disabled={isProcessing || numAmount < 100}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                background: isProcessing ? '#94a3b8' : '#008080',
                color: '#ffffff',
                border: 'none',
                fontWeight: 800,
                fontSize: '1rem',
                cursor: isProcessing ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: '0 4px 14px rgba(0, 128, 128, 0.25)',
                transition: 'all 0.2s'
              }}
            >
              {isProcessing ? (
                <>
                  <span style={{ display: 'inline-block', width: '18px', height: '18px', border: '2px solid #ffffff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Processing Payment...
                </>
              ) : (
                <>
                  <span>Add ₹{numAmount.toLocaleString('en-IN')} to Escrow Wallet</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>
        )}
      </div>
    </div>
  );
};
