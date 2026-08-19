import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useWorkerProfile } from '../hooks/useWorkerProfile';
import { useAuth } from '../auth/AuthContext';
import { Loader } from '../components/Loader';
import { ShieldCheck, Star, MapPin, Clock, Award, CheckCircle2, MessageSquare, Calendar, Camera, Upload, Phone, Mail, User, FileText } from 'lucide-react';
import { useWorkers } from '../hooks/useWorkers';
import { PortalLayout } from '../components/PortalLayout';
import api from '../api/api';
import './pages.css';

export const WorkerProfile: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateUserProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isWorkerPortal = location.pathname.startsWith('/worker/');
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();
  
  let workerId = Number(id);
  if (isWorkerPortal && !id) {
    const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
    const myWorkerProfile = rawWorkersList.find((w: any) => w.user?.id === user?.id || w.id === user?.id || w.user?.email === user?.email);
    if (myWorkerProfile) {
      workerId = myWorkerProfile.id;
    }
  }

  const { data: apiWorker, isLoading } = useWorkerProfile(workerId);

  const rawWorkersList = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];
  const myWorkerProfile = rawWorkersList.find((w: any) => w.user?.id === user?.id || w.id === user?.id || w.user?.email === user?.email);

  const defaultMockWorker = {
    id: myWorkerProfile?.id || 1,
    user: {
      id: user?.id || 1,
      name: user?.name || user?.first_name || 'Shivakumar',
      email: user?.email || 'sagarshivaram44@gmail.com'
    },
    category: myWorkerProfile?.category || 'AC Repair & Electrical Specialist',
    role_title: myWorkerProfile?.role_title || 'Licensed Trade Specialist',
    bio: myWorkerProfile?.bio || 'Certified technician specialized in AC installation, repair, domestic electrical wiring, and home appliance maintenance.',
    skills_summary: myWorkerProfile?.skills_summary || 'Split AC, MCB Switchboards, Leak Diagnosis, Wiring',
    skills: myWorkerProfile?.skills || ['AC Installation', 'Electrical Wiring', 'Leak Repairs', 'Appliance Servicing'],
    hourly_rate: myWorkerProfile?.hourly_rate || 450,
    rating: myWorkerProfile?.rating || 4.8,
    total_reviews: myWorkerProfile?.total_reviews || 48,
    location: myWorkerProfile?.location || 'Hyderabad, India',
    available: myWorkerProfile?.available !== undefined ? myWorkerProfile.available : true,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
    experience_years: myWorkerProfile?.experience_years || 5
  };

  const worker = apiWorker || myWorkerProfile || defaultMockWorker;

  // Form states
  const [name, setName] = useState(user?.name || user?.full_name || 'Shivakumar');
  const [phone, setPhone] = useState(user?.phone || '+91 94412 34567');
  const [email, setEmail] = useState(user?.email || 'sagarshivaram44@gmail.com');
  const [category, setCategory] = useState(worker?.category || 'AC Repair & Electrical Specialist');
  const [hourlyRate, setHourlyRate] = useState(worker?.hourly_rate || 450);
  const [bio, setBio] = useState(worker?.bio || '');
  const [locationStr, setLocationStr] = useState(worker?.location || 'Hyderabad, India');
  const [profilePhoto, setProfilePhoto] = useState(user?.profile_photo || user?.profile_image || worker?.avatar || '');

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || user.full_name || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      if (user.profile_photo || user.profile_image) {
        setProfilePhoto(user.profile_photo || user.profile_image);
      }
    }
  }, [user]);

  useEffect(() => {
    if (worker) {
      setCategory(worker.category || '');
      setHourlyRate(worker.hourly_rate || 450);
      setBio(worker.bio || '');
      setLocationStr(worker.location || '');
      if (!user?.profile_photo && !user?.profile_image) {
        setProfilePhoto(worker.avatar || '');
      }
    }
  }, [worker, user]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Photo = reader.result as string;
        setProfilePhoto(base64Photo);
        // Save to user context instantly so it updates header avatar in real-time!
        if (updateUserProfile) {
          try {
            await updateUserProfile({
              profile_photo: base64Photo,
              profile_image: base64Photo
            });
          } catch (err) {
            console.warn('Failed to update photo in context:', err);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // 1. Update user account details (name, phone, photo)
      if (updateUserProfile) {
        await updateUserProfile({
          name,
          full_name: name,
          phone,
          profile_photo: profilePhoto,
          profile_image: profilePhoto
        });
      }

      // 2. Sync trade details (category, hourly rate, location, bio) to worker profile DB table
      const patchData = {
        category: category,
        hourly_rate: Number(hourlyRate),
        location: locationStr,
        bio: bio
      };
      
      try {
        await api.patch(`/workers/profiles/${worker.id}/`, patchData);
      } catch (err) {
        try {
          await api.patch(`/workers/workerprofile/${worker.id}/`, patchData);
        } catch (err2) {
          console.warn('Backend worker profile patch failed, saved locally:', err2);
        }
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError('Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading && !myWorkerProfile) return <Loader />;

  const workerName = worker.user?.name || worker.user?.first_name || 'Shivakumar (Technician)';

  const pageContent = (
    <>
      {/* Profile Header Banner */}
      <section style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '48px 0 60px 0', borderRadius: isWorkerPortal ? '20px' : '0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <img
            src={worker.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250'}
            alt={workerName}
            style={{ width: '130px', height: '130px', borderRadius: '50%', border: '4px solid #009087', objectFit: 'cover' }}
          />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
              <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: 0, color: '#ffffff' }}>{workerName}</h1>
              <span style={{ background: '#dcfce7', color: '#16a34a', fontSize: '0.78rem', fontWeight: 800, padding: '4px 12px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={14} /> Background Verified
              </span>
            </div>

            <p style={{ fontSize: '1.1rem', color: '#38bdf8', fontWeight: 700, margin: '0 0 12px 0' }}>
              {worker.category || 'AC & Electrical Master Specialist'}
            </p>

            <div style={{ display: 'flex', gap: '24px', color: '#cbd5e1', fontSize: '0.92rem', fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f59e0b', fontWeight: 700 }}>
                <Star size={16} fill="#f59e0b" /> {worker.rating || 4.8} ({worker.total_reviews || 320} reviews)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={16} color="#38bdf8" /> {worker.location || 'Hyderabad, India'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Award size={16} color="#38bdf8" /> {worker.experience_years || 5}+ Years Exp.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Details Grid */}
      <section style={{ padding: '40px 0', background: '#f8fafc' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '32px' }}>
          {/* Left Details Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* About / Bio */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '28px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '12px' }}>About {workerName}</h3>
              <p style={{ color: '#475569', lineHeight: 1.7, fontSize: '0.98rem', margin: 0 }}>
                {worker.bio || `${workerName} is a top-certified trade professional with extensive experience servicing residential and commercial properties. Specializes in prompt diagnosis, clean installation, and emergency repairs.`}
              </p>
            </div>

            {/* Specialized Trade Skills */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '28px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px' }}>Specialized Skills</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {(worker.skills || worker.worker_skills || ['AC Installation', 'Electrical Wiring', 'Leak Repairs', 'Appliance Servicing', 'Circuit Breakers']).map((skillItem: any, idx: number) => {
                  const skillName = typeof skillItem === 'string'
                    ? skillItem
                    : skillItem?.skill_name || skillItem?.name || skillItem?.skill?.name || 'Skilled Specialization';
                  return (
                    <span key={idx} style={{ background: '#e6f4f3', color: '#008080', fontWeight: 700, padding: '8px 16px', borderRadius: '20px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={14} /> {skillName}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Verified Ratings & Reviews Preview */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '28px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Customer Reviews</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 800, color: '#0f172a' }}>Ramesh K.</span>
                    <span style={{ color: '#f59e0b', fontWeight: 700 }}>★ 5.0</span>
                  </div>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0, lineHeight: 1.5 }}>
                    "Punctual, professional, and completed the AC freon refill and electrical wiring in under 45 minutes. Highly recommended!"
                  </p>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 800, color: '#0f172a' }}>Priya M.</span>
                    <span style={{ color: '#f59e0b', fontWeight: 700 }}>★ 5.0</span>
                  </div>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0, lineHeight: 1.5 }}>
                    "Great work! Very clean setup and verified OTP code right after testing the service."
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Booking Card */}
          <div>
            <div style={{ background: '#ffffff', border: '1px solid #009087', borderRadius: '20px', padding: '28px', boxShadow: '0 10px 30px rgba(0,144,135,0.1)', position: 'sticky', top: '90px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '16px' }}>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>Standard Service Rate</span>
                  <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0f172a' }}>
                    {worker.hourly_rate ? `₹${Math.round(parseFloat(String(worker.hourly_rate))).toLocaleString('en-IN')}` : '₹399'}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#64748b' }}> / hr</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#475569' }}>
                  <Clock size={16} color="#008080" />
                  <span>Availability: <strong>Same Day / Scheduled</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem', color: '#475569' }}>
                  <ShieldCheck size={16} color="#008080" />
                  <span>Job Guarantee: <strong>100% Satisfaction</strong></span>
                </div>
              </div>

              {/* Action Buttons */}
              {!isWorkerPortal ? (
                <>
                  <button
                    className="btn btn-teal w-full mb-3"
                    style={{ padding: '14px', fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onClick={() => {
                      const bookingPath = `/bookings/create/${worker.id}`;
                      if (!user) {
                        navigate('/login', { state: { from: bookingPath } });
                      } else {
                        navigate(bookingPath);
                      }
                    }}
                  >
                    <Calendar size={18} />
                    <span>Book Service Now</span>
                  </button>

                  <button
                    className="btn btn-outline w-full"
                    style={{ padding: '12px', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    onClick={() => {
                      const chatPath = '/customer/chat';
                      if (!user) {
                        navigate('/login', { state: { from: chatPath, worker: { id: worker.id, name: workerName } } });
                      } else {
                        navigate(chatPath, { state: { worker: { id: worker.id, name: workerName } } });
                      }
                    }}
                  >
                    <MessageSquare size={16} />
                    <span>Chat with Worker</span>
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: '#f0fdfa', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '12px', textAlign: 'center', color: '#0d9488', fontWeight: 700, fontSize: '0.88rem' }}>
                    This is your profile view
                  </div>
                  <button
                    className="btn btn-teal w-full"
                    style={{ padding: '12px' }}
                    onClick={() => navigate('/worker/kyc')}
                  >
                    Manage KYC Documents
                  </button>
                  <button
                    className="btn btn-outline w-full"
                    style={{ padding: '12px' }}
                    onClick={() => navigate('/worker/dashboard')}
                  >
                    Go to Dashboard
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );

  if (isWorkerPortal) {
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
            
            {/* Header Banner with Profile Avatar Uploader */}
            <div style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '36px 32px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(3, 37, 52, 0.15)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                
                {/* AVATAR WITH CAMERA OVERLAY */}
                <div style={{ position: 'relative', width: '90px', height: '90px' }}>
                  {profilePhoto ? (
                    <img
                      src={profilePhoto}
                      alt="Profile Avatar"
                      style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #009087', boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }}
                    />
                  ) : (
                    <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: '#0d9488', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem', fontWeight: 800, border: '3px solid #ffffff' }}>
                      {name ? name.charAt(0).toUpperCase() : 'W'}
                    </div>
                  )}

                  {/* Camera Trigger Button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Change Profile Photo"
                    style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      background: '#008080',
                      color: '#ffffff',
                      border: '2px solid #ffffff',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Camera size={16} />
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    style={{ display: 'none' }}
                  />
                </div>

                <div>
                  <span style={{ background: '#dcfce7', color: '#16a34a', fontSize: '0.75rem', fontWeight: 900, padding: '4px 12px', borderRadius: '10px' }}>
                    WORKER PORTAL PROFILE
                  </span>
                  <h1 style={{ fontSize: '1.9rem', fontWeight: 800, margin: '6px 0 4px 0', color: '#ffffff' }}>{name || user?.email}</h1>
                  <p style={{ fontSize: '0.9rem', color: '#cbd5e1', margin: '0' }}>Professional Trade Service Provider</p>
                </div>
              </div>
            </div>

            {saved && (
              <div className="success-banner" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '10px' }}>
                <CheckCircle2 size={18} />
                <span>Profile and contact details updated successfully!</span>
              </div>
            )}

            {error && <div className="error-banner" style={{ padding: '12px', borderRadius: '10px' }}>{error}</div>}

            {/* Profile Form */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '32px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Profile & Account Information</h2>

              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                      <User size={16} color="#0d9488" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                      <Mail size={16} color="#0d9488" />
                      Email Address (Verified)
                    </label>
                    <input
                      type="email"
                      disabled
                      value={email}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#64748b' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                      <Phone size={16} color="#0d9488" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                      <Award size={16} color="#0d9488" />
                      Trade Specialization
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 800, color: '#0d9488' }}>₹</span>
                      Hourly Service Rate (₹)
                    </label>
                    <input
                      type="number"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(Number(e.target.value))}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                      <MapPin size={16} color="#0d9488" />
                      Service Location / Region
                    </label>
                    <input
                      type="text"
                      value={locationStr}
                      onChange={(e) => setLocationStr(e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: '#334155', marginBottom: '6px' }}>
                    <FileText size={16} color="#0d9488" />
                    Professional Bio & Services Offered
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-teal"
                  style={{ alignSelf: 'flex-start', padding: '12px 30px', fontSize: '0.95rem', fontWeight: 800, marginTop: '10px' }}
                >
                  {loading ? 'Saving Settings...' : 'Save Profile Settings'}
                </button>
              </form>
            </div>
      </PortalLayout>
    );
  }

  return (
    <div className="public-page-wrapper">
      {pageContent}
    </div>
  );
};
