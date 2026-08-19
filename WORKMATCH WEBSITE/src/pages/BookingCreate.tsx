import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useWorkerProfile } from '../hooks/useWorkerProfile';
import { useWorkers } from '../hooks/useWorkers';
import { useCreateBooking } from '../hooks/useBookings';
import { PortalLayout } from '../components/PortalLayout';
import { Loader } from '../components/Loader';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CreditCard, 
  ShieldCheck, 
  ArrowLeft, 
  CheckCircle2, 
  UserCheck, 
  Wrench, 
  FileText 
} from 'lucide-react';
import './pages.css';

export const BookingCreate: React.FC = () => {
  const { workerId } = useParams();
  const navigate = useNavigate();
  
  const [selectedWorkerId, setSelectedWorkerId] = useState<number>(Number(workerId) || 0);
  const { data: workerData, isLoading: workerLoading } = useWorkerProfile(selectedWorkerId);
  const { data: allWorkers } = useWorkers();
  const { mutateAsync: createBooking, isPending: submitting } = useCreateBooking();

  const [serviceName, setServiceName] = useState('');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 11:00 AM');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('cash');
  const [price, setPrice] = useState('499');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];

  // Match selected worker profile by ID
  const currentWorker = rawWorkersList.find((w: any) => String(w.id) === String(selectedWorkerId) || String(w.user?.id) === String(selectedWorkerId)) || workerData;

  useEffect(() => {
    if (currentWorker) {
      if (currentWorker.category || currentWorker.role_title) {
        setServiceName(currentWorker.category || currentWorker.role_title || 'Trade Service');
      }
      if (currentWorker.hourly_rate) {
        const numeric = String(currentWorker.hourly_rate).replace(/[^0-9.]/g, '');
        const parsed = parseFloat(numeric);
        if (!isNaN(parsed) && parsed > 0) setPrice(String(Math.round(parsed)));
      }
    }
  }, [currentWorker, selectedWorkerId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceName || !address || !date || !timeSlot) {
      setError('Please complete all required fields (*)');
      return;
    }
    setError('');

    try {
      const payload: any = {
        service_name: serviceName,
        address,
        date,
        time_slot: timeSlot,
        price: Number(price) || 499,
        payment_method: paymentMethod,
        description: notes || 'Standard customer service booking',
        booking_id: `WM${Math.floor(10000 + Math.random() * 90000)}`,
        status: 'upcoming'
      };

      if (selectedWorkerId && selectedWorkerId > 0) {
        const workerUserId = currentWorker?.user?.id || currentWorker?.user;
        payload.worker = workerUserId ? Number(workerUserId) : selectedWorkerId;
      }

      await createBooking(payload);
      setSuccess(true);
      setTimeout(() => {
        navigate('/customer/bookings');
      }, 1500);
    } catch (err: any) {
      setError('Failed to confirm booking. Please verify inputs.');
    }
  };

  if (workerLoading && !currentWorker) return <Loader />;

  const assignedName = currentWorker?.user?.name || currentWorker?.user_name || currentWorker?.user?.first_name || (currentWorker?.user_email ? currentWorker.user_email.split('@')[0] : `Technician #${selectedWorkerId}`);
  const assignedCategory = currentWorker?.category || currentWorker?.role_title || 'Licensed Technician';
  const assignedRating = currentWorker?.rating || '4.8';
  const rawAvatar = currentWorker?.user_image || currentWorker?.avatar || (currentWorker?.user as any)?.profile_image;
  const assignedAvatar = rawAvatar 
    ? (typeof rawAvatar === 'string' && rawAvatar.startsWith('/media/') ? `http://127.0.0.1:8000${rawAvatar}` : rawAvatar)
    : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120';

  return (
    <PortalLayout role="customer">
        
        {/* Back navigation button */}
        <Link 
          to="/workers" 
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
            transition: 'all 0.15s ease',
            marginBottom: '16px'
          }}
          className="back-btn-hover"
        >
          <span>← Back to Workers</span>
        </Link>

        {/* Hero Header Banner */}
        <div 
          style={{ 
            background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', 
            color: '#ffffff', 
            padding: '28px 36px', 
            borderRadius: '16px', 
            marginBottom: '28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 8px 24px rgba(3, 37, 52, 0.15)'
          }}
        >
          <div>
            <span style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', fontWeight: 900, padding: '3px 10px', borderRadius: '10px' }}>
              SECURE SERVICE BOOKING
            </span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '8px 0 4px 0', color: '#ffffff' }}>
              Schedule Service Booking
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.92rem', margin: 0 }}>
              Connect with verified technicians and lock in guaranteed service rates.
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block' }}>Estimated Service Total</span>
            <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#38bdf8' }}>₹{price}</span>
          </div>
        </div>

        {success && (
          <div className="success-banner mb-4" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '16px 20px', borderRadius: '12px', fontWeight: 700 }}>
            <CheckCircle2 size={20} />
            <span>Booking confirmed successfully! Redirecting to My Bookings...</span>
          </div>
        )}

        {error && (
          <div className="error-banner mb-4" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '14px 18px', borderRadius: '12px', fontWeight: 600 }}>
            {error}
          </div>
        )}

        {/* 2-COLUMN DESKTOP BOOKING FORM */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) 1fr', gap: '28px', alignItems: 'start' }}>
          
          {/* LEFT FORM COLUMN */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '32px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
              
              {/* 1. Worker Selection / Summary */}
              <div className="form-group">
                <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                  <UserCheck size={16} color="#008080" />
                  Assigned Worker / Pro
                </label>

                {selectedWorkerId > 0 && currentWorker ? (
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <img
                      src={assignedAvatar}
                      alt={assignedName}
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #009087' }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                        {assignedName}
                      </h4>
                      <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>
                        {assignedCategory} • {assignedRating} ★
                      </p>
                    </div>
                  </div>
                ) : (
                  <select
                    value={selectedWorkerId}
                    onChange={(e) => setSelectedWorkerId(Number(e.target.value))}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', background: '#ffffff' }}
                  >
                    <option value={0}>Select a technician (Optional - or let WorkMatch auto-assign)</option>
                    {rawWorkersList.map((w: any) => (
                      <option key={w.id} value={w.id}>
                        {w.user?.name || w.user_name || w.user?.first_name || 'Technician'} ({w.category || w.role_title || 'Pro'})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* 2. Service & Category Selection */}
              <div className="form-group">
                <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                  <Wrench size={16} color="#008080" />
                  Service Name / Category <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AC Repair & Servicing or Bathroom Pipe Leak Repair"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a' }}
                />
              </div>

              {/* 3. Address Input */}
              <div className="form-group">
                <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                  <MapPin size={16} color="#008080" />
                  Service Address <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Flat No, Building, Street, Area, City, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a' }}
                />
              </div>

              {/* 4. Date & Time Slot Selection */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                    <Calendar size={16} color="#008080" />
                    Preferred Date <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a' }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                    <Clock size={16} color="#008080" />
                    Time Slot <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', background: '#ffffff' }}
                  >
                    <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM (Morning)</option>
                    <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM (Midday)</option>
                    <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM (Afternoon)</option>
                    <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM (Evening)</option>
                  </select>
                </div>
              </div>

              {/* 5. Payment Method Selection */}
              <div className="form-group">
                <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                  <CreditCard size={16} color="#008080" />
                  Payment Method <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    style={{
                      padding: '14px',
                      borderRadius: '12px',
                      border: paymentMethod === 'cash' ? '2px solid #008080' : '1px solid #cbd5e1',
                      background: paymentMethod === 'cash' ? '#e6f4f3' : '#ffffff',
                      color: paymentMethod === 'cash' ? '#008080' : '#475569',
                      fontWeight: 800,
                      cursor: 'pointer',
                      textAlign: 'center',
                      fontSize: '0.9rem'
                    }}
                  >
                    💵 Cash on Service
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online')}
                    style={{
                      padding: '14px',
                      borderRadius: '12px',
                      border: paymentMethod === 'online' ? '2px solid #0284c7' : '1px solid #cbd5e1',
                      background: paymentMethod === 'online' ? '#e0f2fe' : '#ffffff',
                      color: paymentMethod === 'online' ? '#0284c7' : '#475569',
                      fontWeight: 800,
                      cursor: 'pointer',
                      textAlign: 'center',
                      fontSize: '0.9rem'
                    }}
                  >
                    💳 Wallet / Online Payment
                  </button>
                </div>
              </div>

              {/* 6. Special Instructions / Notes */}
              <div className="form-group">
                <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                  <FileText size={16} color="#008080" />
                  Special Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe problem details, gate code, or specific requests..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a' }}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn-teal w-full mt-2"
                disabled={submitting}
                style={{ padding: '16px', fontSize: '1.05rem', fontWeight: 800, borderRadius: '12px' }}
              >
                {submitting ? 'Confirming Booking...' : 'Confirm & Schedule Service'}
              </button>
            </form>
          </div>

          {/* RIGHT SUMMARY SIDEBAR */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                Booking Summary
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem', color: '#475569' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Service Rate:</span>
                  <strong style={{ color: '#0f172a' }}>₹{price}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Inspection Fee:</span>
                  <strong style={{ color: '#16a34a' }}>FREE</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>OTP Protection:</span>
                  <strong style={{ color: '#0284c7' }}>Included</strong>
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem' }}>
                  <span style={{ fontWeight: 800, color: '#0f172a' }}>Total Amount:</span>
                  <strong style={{ fontWeight: 900, color: '#008080' }}>₹{price}</strong>
                </div>
              </div>
            </div>

            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldCheck size={28} color="#0284c7" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: '0.85rem', color: '#0369a1', fontWeight: 600, margin: 0, lineHeight: 1.4 }}>
                100% Satisfaction Guarantee. Payment is released only after you verify completion with 4-digit OTP.
              </p>
            </div>
          </div>

        </div>

    </PortalLayout>
  );
};
