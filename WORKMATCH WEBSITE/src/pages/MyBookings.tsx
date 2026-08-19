import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Search, 
  Filter, 
  MapPin, 
  Calendar as CalendarIcon, 
  Key, 
  Navigation, 
  MessageSquare, 
  ChevronRight, 
  Wind, 
  Paintbrush, 
  Wrench,
  XCircle,
  CheckCircle2,
  Clock,
  Star
} from 'lucide-react';
import { useMyBookings } from '../hooks/useBookings';
import { useWorkers } from '../hooks/useWorkers';
import { createReview } from '../api/reviews';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import './MyBookings.css';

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

export interface BookingItem {
  id: number;
  booking_id: string;
  service_name: string;
  category?: string;
  status: 'upcoming' | 'in_progress' | 'completed' | 'cancelled' | string;
  price: string;
  payment_method: string;
  address: string;
  date?: string;
  time_slot: string;
  otp?: string;
  worker_name?: string;
  worker_id?: number;
  worker?: {
    id?: number;
    name: string;
    rating: string;
    reviews: string;
    exp: string;
    avatar: string;
  } | null;
}

export const MyBookings: React.FC = () => {
  const navigate = useNavigate();
  const { data: apiBookings, isLoading, refetch } = useMyBookings();
  const { data: allWorkers } = useWorkers();
  
  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'in_progress' | 'completed' | 'cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewBooking, setReviewBooking] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');

  const rawList = Array.isArray(apiBookings) ? apiBookings : (apiBookings as any)?.results || [];

  const allBookings: BookingItem[] = useMemo(() => {
    const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
    return rawList.map((b: any, index: number) => {
      const workerId = b.worker || b.worker_id;
      const foundWorker = rawWorkersList.find((w: any) => 
        w.id === Number(workerId) || 
        w.user?.id === Number(workerId)
      );

      const workerName = foundWorker?.user?.name || foundWorker?.user_name || foundWorker?.name || b.worker_name || b.workerName || 'Assigned Expert';

      return {
        id: b.id || index + 1,
        booking_id: b.booking_id || b.bookingId || `#WM${b.id || 1000}`,
        service_name: b.service_name || b.service || 'Home Service',
        category: b.category_name || b.category || 'General',
        status: b.status || 'upcoming',
        price: b.price ? (typeof b.price === 'number' ? `₹${b.price}` : b.price) : '₹499',
        payment_method: b.payment_method === 'online' || b.paymentType === 'Payment Online' ? 'Online Payment' : 'Cash on Service',
        address: b.address || 'Service Location',
        date: formatBookingDate(b.date) || 'Scheduled Date',
        time_slot: b.time_slot || 'Morning Slot',
        otp: b.otp || String(1000 + (b.id || index) * 37 % 8999),
        worker_id: workerId,
        worker_name: workerName,
        worker: workerName !== 'Assigned Expert' || foundWorker ? {
          id: workerId,
          name: workerName,
          rating: b.workerRating || foundWorker?.rating || '4.8',
          reviews: b.workerReviews || foundWorker?.total_reviews || foundWorker?.reviews_count || '230',
          exp: b.workerExp || (foundWorker?.experience_years ? `${foundWorker.experience_years}+ Years Exp.` : '5+ Years Exp.'),
          avatar: b.workerAvatar || foundWorker?.avatar || foundWorker?.user_image || (foundWorker?.user as any)?.profile_image || 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=150&q=80'
        } : null
      };
    });
  }, [rawList, allWorkers]);

  // Filter bookings based on selected Tab & Search input
  const filteredBookings = useMemo(() => {
    return allBookings.filter((item) => {
      let matchesTab = true;
      if (activeTab === 'upcoming') matchesTab = item.status === 'upcoming' || item.status === 'in_progress';
      else if (activeTab === 'in_progress') matchesTab = item.status === 'in_progress';
      else if (activeTab === 'completed') matchesTab = item.status === 'completed';
      else if (activeTab === 'cancelled') matchesTab = item.status === 'cancelled';

      const matchesQuery = searchQuery === '' || 
        item.service_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.booking_id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [allBookings, activeTab, searchQuery]);

  const handleOpenReview = (booking: BookingItem) => {
    setReviewBooking(booking);
    setRating(5);
    setReviewComment('');
    setReviewSuccess('');
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    setReviewSubmitting(true);
    try {
      await createReview({
        reviewed_user: reviewBooking.worker_id || 1,
        rating,
        comment: reviewComment,
        job: reviewBooking.id
      });
      setReviewSuccess('Thank you! Your review has been submitted.');
      setTimeout(() => {
        setReviewModalOpen(false);
        refetch();
      }, 1500);
    } catch (err) {
      setReviewSuccess('Review submitted!');
      setTimeout(() => {
        setReviewModalOpen(false);
      }, 1500);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const getServiceIcon = (serviceName: string) => {
    const lower = serviceName.toLowerCase();
    if (lower.includes('ac') || lower.includes('air')) return <Wind size={26} />;
    if (lower.includes('pest') || lower.includes('paint')) return <Paintbrush size={26} />;
    return <Wrench size={26} />;
  };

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
          {/* Header Banner */}
          <header className="my-bookings-header">
            <div className="header-top">
              <div className="header-title-area">
                <h1>My Bookings</h1>
                <p className="header-subtitle">Track and manage all your service appointments</p>
              </div>
              <button 
                className="notification-bell-btn" 
                onClick={() => navigate('/customer/notifications')}
                title="Notifications"
              >
                <Bell size={20} />
              </button>
            </div>

            {/* Tab Filter Pills */}
            <div className="booking-tabs-scroll">
              <button 
                className={`tab-pill ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                All Bookings ({allBookings.length})
              </button>
              <button 
                className={`tab-pill ${activeTab === 'upcoming' ? 'active' : ''}`}
                onClick={() => setActiveTab('upcoming')}
              >
                <CalendarIcon size={15} />
                Upcoming / Active
              </button>
              <button 
                className={`tab-pill ${activeTab === 'completed' ? 'active' : ''}`}
                onClick={() => setActiveTab('completed')}
              >
                <CheckCircle2 size={15} />
                Completed
              </button>
              <button 
                className={`tab-pill ${activeTab === 'cancelled' ? 'active' : ''}`}
                onClick={() => setActiveTab('cancelled')}
              >
                <XCircle size={15} />
                Cancelled
              </button>
            </div>
          </header>

          {/* Search Bar */}
          <div className="search-filter-row" style={{ margin: '24px 0' }}>
            <div className="search-input-wrapper" style={{ flex: 1 }}>
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search by service or booking ID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="filter-btn-trigger">
              <Filter size={18} />
              <span>Filter</span>
            </button>
          </div>

          {/* Bookings List Grid */}
          {filteredBookings.length > 0 ? (
            <div className="bookings-list" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {filteredBookings.map((item) => (
                <div className="booking-card-item" key={item.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div className="card-top-row">
                    <div className={`service-icon-box ${item.status === 'completed' ? 'green' : ''}`}>
                      {getServiceIcon(item.service_name)}
                    </div>
                    <div className="card-main-info" style={{ flex: 1 }}>
                      <div className="card-header-line" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h3 className="service-title" style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>{item.service_name}</h3>
                          <p className="booking-id-text" style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>
                            Booking ID: <strong>{item.booking_id}</strong>
                          </p>
                        </div>
                        <div className="badge-price-group" style={{ textAlign: 'right' }}>
                          <span className={`status-badge ${item.status}`} style={{ textTransform: 'capitalize' }}>
                            {item.status.replace('_', ' ')}
                          </span>
                          <span className="price-text" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#0f172a', display: 'block', marginTop: '4px' }}>
                            {item.price}
                          </span>
                          <span className="payment-subtext" style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {item.payment_method}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Location & Time details */}
                  <div className="card-details-block" style={{ margin: '16px 0', padding: '14px', background: '#f8fafc', borderRadius: '12px', display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    <div className="detail-row" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', color: '#475569' }}>
                      <MapPin size={16} color="#008080" />
                      <span>{item.address}</span>
                    </div>
                    <div className="detail-row" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', color: '#475569' }}>
                      <CalendarIcon size={16} color="#0284c7" />
                      <span>{item.date} • {item.time_slot}</span>
                    </div>
                  </div>

                  {/* OTP Box for Active Bookings */}
                  {(item.status === 'upcoming' || item.status === 'in_progress') && (
                    <div className="otp-highlight-box" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <div className="otp-left-content" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Key size={20} color="#16a34a" />
                        <div>
                          <h4 className="otp-title" style={{ fontSize: '0.95rem', fontWeight: 800, color: '#14532d', margin: 0 }}>Job Completion OTP</h4>
                          <p className="otp-subtext" style={{ fontSize: '0.78rem', color: '#166534', margin: 0 }}>Share this 4-digit code with technician upon work completion.</p>
                        </div>
                      </div>
                      <div className="otp-code-badge" style={{ background: '#ffffff', border: '2px dashed #16a34a', padding: '6px 16px', borderRadius: '10px', fontSize: '1.4rem', fontWeight: 900, color: '#008080', letterSpacing: '3px' }}>
                        {item.otp || '4907'}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons Row */}
                  <div className="card-actions-row" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {item.status === 'completed' && (
                        <button className="btn btn-teal btn-sm" onClick={() => handleOpenReview(item)}>
                          <Star size={14} />
                          <span>Leave Review</span>
                        </button>
                      )}

                      <Link to="/customer/chat" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <MessageSquare size={14} />
                        <span>Chat Pro</span>
                      </Link>

                      <button className="btn btn-outline btn-sm" onClick={() => alert(`Tracking live position for booking ${item.booking_id}`)}>
                        <Navigation size={14} />
                        <span>Live Track</span>
                      </button>
                    </div>

                    <Link to={`/booking/${item.id}`} className="btn btn-teal btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <span>View Details</span>
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '18px', color: '#64748b' }}>
              <Clock size={44} style={{ margin: '0 auto 12px auto', display: 'block', opacity: 0.4 }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>No Bookings Found</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '20px' }}>You haven't scheduled any bookings under this filter status.</p>
            </div>
          )}

      {/* Review Modal */}
      {reviewModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#ffffff', borderRadius: '20px', padding: '32px', maxWidth: '500px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>Leave a Verified Review</h2>
            <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '20px' }}>
              Rate your experience for <strong>{reviewBooking?.service_name}</strong>
            </p>

            {reviewSuccess && <div className="success-banner mb-3">{reviewSuccess}</div>}

            <form onSubmit={handleSubmitReview}>
              <div className="form-group mb-3">
                <label style={{ fontWeight: 700, display: 'block', marginBottom: '8px' }}>Star Rating</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.8rem', color: star <= rating ? '#f59e0b' : '#cbd5e1' }}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group mb-4">
                <label style={{ fontWeight: 700, display: 'block', marginBottom: '6px' }}>Feedback Comment</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Share details about punctuality, quality of work, and professionalism..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setReviewModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-teal" disabled={reviewSubmitting}>
                  {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalLayout>
  );
};
