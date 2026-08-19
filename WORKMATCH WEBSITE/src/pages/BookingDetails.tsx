import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useBooking } from '../hooks/useBookings';
import { useWorkers } from '../hooks/useWorkers';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  MapPin, 
  User, 
  Phone, 
  MessageSquare, 
  ShieldCheck, 
  Key, 
  Download, 
  Navigation, 
  CreditCard, 
  Star, 
  HelpCircle,
  FileText
} from 'lucide-react';
import './pages.css';

export const BookingDetails: React.FC = () => {
  const { id } = useParams();
  const bookingId = Number(id) || 18;
  const navigate = useNavigate();
  const { data: apiBooking, isLoading } = useBooking(bookingId);
  const { data: allWorkers } = useWorkers();

  // Fallback mock records to guarantee instant, complete booking details for any ID
  const defaultBookingsMap: Record<number, any> = {
    18: {
      id: 18,
      booking_id: '#WM67216',
      service_name: 'AC Repair & Maintenance',
      category: 'Cooling & Appliances',
      status: 'in_progress',
      price: 549,
      tax: 50,
      payment_method: 'WorkMatch Escrow Wallet',
      payment_status: 'Completed',
      address: 'Plot 42, Anna Nagar West, Chennai, Tamil Nadu - 600040',
      date: 'Today, 09:00 AM - 11:00 AM',
      datetime: new Date().toISOString(),
      otp: '4907',
      notes: 'AC is not cooling properly and making buzzing sound.',
      worker: {
        id: 101,
        name: 'Shivakumar',
        phone: '+91 98765 43210',
        rating: '4.8',
        reviews: '230',
        experience: '6 Years Exp.',
        avatar: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=200'
      },
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=600'
    },
    1: {
      id: 1,
      booking_id: '#WM1001',
      service_name: 'Plumbing Service & Pipe Repair',
      category: 'Plumbing',
      status: 'completed',
      price: 650,
      tax: 60,
      payment_method: 'Cash on Service',
      payment_status: 'Completed',
      address: 'Flat 302, Green Avenue, T. Nagar, Chennai - 600017',
      date: 'Yesterday, 10:30 AM',
      datetime: new Date(Date.now() - 86400000).toISOString(),
      otp: '3819',
      notes: 'Bathroom sink pipe leaking water rapidly.',
      worker: {
        id: 102,
        name: 'Murali',
        phone: '+91 98123 45678',
        rating: '4.6',
        reviews: '185',
        experience: '8 Years Exp.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
      },
      image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=600'
    },
    2: {
      id: 2,
      booking_id: '#WM1002',
      service_name: 'Electrical Wiring & Switch Fix',
      category: 'Electrical Work',
      status: 'completed',
      price: 750,
      tax: 70,
      payment_method: 'Online Escrow',
      payment_status: 'Completed',
      address: 'No. 12, Main Road, Velachery, Chennai - 600042',
      date: '05 Aug 2026, 02:00 PM',
      datetime: '2026-08-05T14:00:00Z',
      otp: '5521',
      notes: 'Main distribution board circuit breaker tripping continuously.',
      worker: {
        id: 103,
        name: 'Ramesh',
        phone: '+91 97890 12345',
        rating: '4.7',
        reviews: '142',
        experience: '5 Years Exp.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
      },
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=600'
    }
  };

  const rawBookingData = apiBooking || defaultBookingsMap[bookingId] || {
    id: bookingId,
    booking_id: `#WM${1000 + bookingId}`,
    service_name: 'Home Maintenance Service',
    category: 'General Home Care',
    status: 'upcoming',
    price: 499,
    tax: 45,
    payment_method: 'Online Escrow',
    payment_status: 'Completed',
    address: 'Customer Registered Address, Chennai, TN',
    date: 'Scheduled Appointment Time',
    otp: '4907',
    notes: 'Service technician assigned.',
    worker: {
      id: 99,
      name: 'Verified WorkMatch Partner',
      phone: '+91 98000 00000',
      rating: '4.8',
      reviews: '210',
      experience: '5+ Years Exp.',
      avatar: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=200'
    },
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600'
  };

  const formatBookingDate = (dateStr?: string) => {
    if (!dateStr) return 'Today';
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

  const formatCreationDateTime = (rawDatetime?: string) => {
    if (!rawDatetime) return 'Today';
    const d = new Date(rawDatetime);
    if (isNaN(d.getTime())) return rawDatetime;
    return d.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  if (isLoading) return <Loader />;

  const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];

  const foundWorker = typeof rawBookingData.worker === 'object' && rawBookingData.worker !== null
    ? rawBookingData.worker
    : rawWorkersList.find((w: any) => 
        w.id === Number(rawBookingData.worker) || 
        w.user?.id === Number(rawBookingData.worker) ||
        w.id === Number(rawBookingData.worker_id)
      );

  const status = rawBookingData.status || 'upcoming';
  const workerObj = {
    name: foundWorker?.user?.name || foundWorker?.user_name || foundWorker?.name || rawBookingData.worker_name || 'Verified WorkMatch Partner',
    rating: foundWorker?.rating || '4.8',
    phone: foundWorker?.phone || foundWorker?.user?.phone || '+91 98000 00000',
    avatar: (() => {
      const rawImg = foundWorker?.avatar || 
                     foundWorker?.user_image || 
                     foundWorker?.profile_image || 
                     foundWorker?.profile_photo || 
                     (foundWorker?.user as any)?.profile_image || 
                     (foundWorker?.user as any)?.profile_photo;
      if (!rawImg) {
        return `https://api.dicebear.com/7.x/initials/svg?seed=${foundWorker?.user?.name || foundWorker?.user_name || foundWorker?.name || 'Worker'}&backgroundColor=0d9488&textColor=ffffff`;
      }
      if (typeof rawImg === 'string' && rawImg.startsWith('/media/')) {
        return `http://127.0.0.1:8000${rawImg}`;
      }
      return rawImg;
    })(),
    reviews: foundWorker?.total_reviews || foundWorker?.reviews_count || '210',
    experience: foundWorker?.experience_years ? `${foundWorker.experience_years}+ Years Exp.` : (foundWorker?.experience || '5+ Years Exp.')
  };

  const priceVal = typeof rawBookingData.price === 'number' ? rawBookingData.price : parseFloat(String(rawBookingData.price).replace(/[^0-9.]/g, '')) || 549;
  const taxVal = rawBookingData.tax || 50;
  const totalVal = priceVal + taxVal;

  return (
    <PortalLayout role="customer">
          
          {/* Header Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <Link 
                to="/customer/bookings" 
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
                  marginBottom: '10px'
                }}
                className="back-btn-hover"
              >
                <span>← Back to Bookings</span>
              </Link>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                Booking Details
                <span style={{ fontSize: '0.9rem', background: '#e6f4f3', color: '#008080', padding: '4px 12px', borderRadius: '10px', fontWeight: 800 }}>
                  {rawBookingData.booking_id || `#WM${bookingId}`}
                </span>
              </h1>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => alert(`Downloading PDF Invoice for ${rawBookingData.booking_id}...`)}
                style={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={16} /> Download Invoice
              </button>
              <button 
                onClick={() => navigate('/contact')}
                style={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', padding: '10px 16px', borderRadius: '10px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <HelpCircle size={16} /> Get Support
              </button>
            </div>
          </div>

          {/* MAIN BOOKING SUMMARY CARD */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            
            {/* Top Row: Service Banner & Status Pill */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <img 
                  src={rawBookingData.image || 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=250'}
                  alt={rawBookingData.service_name}
                  style={{ width: '100px', height: '80px', borderRadius: '14px', objectFit: 'cover' }}
                />
                <div>
                  <span style={{ fontSize: '0.78rem', color: '#008080', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {rawBookingData.category || 'Home Services'}
                  </span>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a', margin: '2px 0 6px 0' }}>
                    {rawBookingData.service_name || 'AC Repair & Maintenance'}
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                    Booking Created: <strong>{formatCreationDateTime(rawBookingData.created_at || rawBookingData.datetime)}</strong>
                  </p>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ 
                  background: status === 'completed' ? '#dcfce7' : status === 'cancelled' ? '#fef2f2' : '#e0f2fe',
                  color: status === 'completed' ? '#166534' : status === 'cancelled' ? '#dc2626' : '#0369a1',
                  fontSize: '0.82rem',
                  fontWeight: 900,
                  padding: '6px 16px',
                  borderRadius: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  display: 'inline-block'
                }}>
                  ● {status.replace('_', ' ')}
                </span>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0f172a', marginTop: '8px' }}>
                  ₹{priceVal.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* 4-STEP LIVE TRACKING STEPPER */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', marginBottom: '28px' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' }}>
                Service Fulfillment Stepper
              </h4>

              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', textAlign: 'center' }}>
                {/* Step 1 */}
                <div style={{ flex: 1, zIndex: 1 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#16a34a', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px auto', fontSize: '0.85rem', fontWeight: 900 }}>✓</div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#16a34a', display: 'block' }}>Order Confirmed</span>
                  <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Verified</span>
                </div>

                {/* Step 2 */}
                <div style={{ flex: 1, zIndex: 1 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: status === 'cancelled' ? '#dc2626' : '#008080', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px auto', fontSize: '0.85rem', fontWeight: 900 }}>
                    {status === 'completed' ? '✓' : '2'}
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#008080', display: 'block' }}>In Progress</span>
                  <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Technician On-Site</span>
                </div>

                {/* Step 3 */}
                <div style={{ flex: 1, zIndex: 1 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: status === 'completed' ? '#16a34a' : '#e2e8f0', color: status === 'completed' ? '#ffffff' : '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px auto', fontSize: '0.85rem', fontWeight: 900 }}>
                    {status === 'completed' ? '✓' : '3'}
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: status === 'completed' ? 800 : 600, color: status === 'completed' ? '#16a34a' : '#94a3b8', display: 'block' }}>Completed</span>
                  <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Work Inspected</span>
                </div>

                {/* Step 4 */}
                <div style={{ flex: 1, zIndex: 1 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e2e8f0', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 6px auto', fontSize: '0.85rem', fontWeight: 900 }}>4</div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', display: 'block' }}>Review & Rating</span>
                  <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Feedback</span>
                </div>
              </div>
            </div>

            {/* OTP HIGHLIGHT BOX FOR IN-PROGRESS/UPCOMING */}
            {(status === 'upcoming' || status === 'in_progress') && (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '16px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#dcfce7', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Key size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#14532d', margin: '0 0 2px 0' }}>Job Completion Security OTP</h4>
                    <p style={{ fontSize: '0.82rem', color: '#166534', margin: 0 }}>
                      Share this 4-digit code with technician <strong>{workerObj.name}</strong> only after work completion.
                    </p>
                  </div>
                </div>

                <div style={{ background: '#ffffff', border: '2px dashed #16a34a', padding: '8px 20px', borderRadius: '12px', fontSize: '1.6rem', fontWeight: 900, color: '#008080', letterSpacing: '4px' }}>
                  {rawBookingData.otp || '4907'}
                </div>
              </div>
            )}

            {/* 2 COLUMN GRID FOR WORKER & LOCATION / PAYMENT DETAILS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
              
              {/* LEFT COLUMN: ASSIGNED WORKER PRO CARD */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', background: '#ffffff' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <User size={18} color="#008080" /> Assigned Technician Pro
                </h3>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '18px' }}>
                  <img 
                    src={workerObj.avatar || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=150'}
                    alt={workerObj.name}
                    style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #008080' }}
                  />
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                      {workerObj.name}
                    </h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#64748b' }}>
                      <span style={{ color: '#d97706', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <Star size={14} fill="#d97706" color="#d97706" /> {workerObj.rating || '4.8'}
                      </span>
                      <span>({workerObj.reviews || '230'} Reviews)</span>
                      <span>• {workerObj.experience || '6 Years Exp.'}</span>
                    </div>
                    <span style={{ background: '#dcfce7', color: '#166534', fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', marginTop: '4px', display: 'inline-block' }}>
                      Verified Background Checked
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={() => navigate('/customer/chat')}
                    style={{ flex: 1, padding: '10px', borderRadius: '10px', background: '#008080', color: '#ffffff', border: 'none', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <MessageSquare size={16} /> Chat Pro
                  </button>
                  <a 
                    href={`tel:${workerObj.phone || '+919876543210'}`}
                    style={{ flex: 1, padding: '10px', borderRadius: '10px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', textDecoration: 'none' }}
                  >
                    <Phone size={16} /> Call Worker
                  </a>
                </div>
              </div>

              {/* RIGHT COLUMN: LOCATION & PAYMENT SUMMARY */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Appointment Location */}
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', background: '#ffffff' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MapPin size={18} color="#008080" /> Service Location & Schedule
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: '#475569' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <CalendarIcon size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong style={{ color: '#0f172a', display: 'block' }}>Date & Time:</strong>
                        <span>{formatBookingDate(rawBookingData.date)} • {rawBookingData.time_slot || 'Morning Slot'}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <MapPin size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong style={{ color: '#0f172a', display: 'block' }}>Address:</strong>
                        <span>{rawBookingData.address || 'Anna Nagar West, Chennai'}</span>
                      </div>
                    </div>

                    {rawBookingData.notes && (
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', background: '#f8fafc', padding: '10px', borderRadius: '8px', marginTop: '4px' }}>
                        <FileText size={16} color="#64748b" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Notes: {rawBookingData.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Billing Summary */}
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px', background: '#ffffff' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CreditCard size={18} color="#008080" /> Payment & Escrow Status
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                      <span>Service Fee</span>
                      <span>₹{priceVal.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                      <span>Platform & Inspection Fee</span>
                      <span>₹{taxVal.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 900, color: '#0f172a', fontSize: '1rem' }}>
                      <span>Total Amount</span>
                      <span style={{ color: '#008080' }}>₹{totalVal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div style={{ marginTop: '14px', background: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', fontSize: '0.78rem', color: '#166534', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} color="#16a34a" />
                    <span>Protected in WorkMatch Escrow ({rawBookingData.payment_method || 'Wallet'})</span>
                  </div>
                </div>

              </div>

            </div>

            {/* ACTION FOOTER */}
            <div style={{ marginTop: '28px', borderTop: '1px solid #f1f5f9', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <button 
                onClick={() => alert(`Tracking live technician GPS for ${rawBookingData.booking_id}...`)}
                style={{ padding: '12px 20px', borderRadius: '12px', background: '#008080', color: '#ffffff', border: 'none', fontWeight: 800, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Navigation size={18} /> Track Technician Location Live
              </button>

              <button 
                onClick={() => navigate('/customer/bookings')}
                style={{ padding: '12px 20px', borderRadius: '12px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#334155', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
              >
                Return to Bookings List
              </button>
            </div>

          </div>

    </PortalLayout>
  );
};
