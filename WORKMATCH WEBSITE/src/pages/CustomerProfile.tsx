import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { PortalLayout } from '../components/PortalLayout';
import { User, Mail, Phone, Building, MapPin, FileText, CheckCircle2, Camera, Upload } from 'lucide-react';
import './pages.css';

export const CustomerProfile: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [name, setName] = useState(user?.name || user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [companyName, setCompanyName] = useState(user?.company_name || '');
  const [companyAddress, setCompanyAddress] = useState(user?.employer_profile?.company_address || '');
  const [businessType, setBusinessType] = useState(user?.bio || user?.employer_profile?.business_type || '');
  const [profilePhoto, setProfilePhoto] = useState(user?.profile_photo || user?.profile_image || '');
  
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || user.full_name || '');
      setPhone(user.phone || '');
      setCompanyName(user.company_name || '');
      setCompanyAddress(user.employer_profile?.company_address || '');
      setBusinessType(user.bio || user.employer_profile?.business_type || '');
      setProfilePhoto(user.profile_photo || user.profile_image || '');
    }
  }, [user]);

  // Handle Photo File Selection & Base64 Conversion
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Photo size must be under 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfilePhoto(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await updateUserProfile({
        name,
        full_name: name,
        phone,
        company_name: companyName,
        profile_photo: profilePhoto,
        profile_image: profilePhoto,
        employer_profile: {
          company_address: companyAddress,
          business_type: businessType,
        }
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError('Failed to update customer profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
          
          {/* Header Banner with Profile Avatar Uploader */}
          <div style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '36px 32px', borderRadius: '20px', marginBottom: '24px', boxShadow: '0 10px 30px rgba(3, 37, 52, 0.15)' }}>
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
                  <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: '#0284c7', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem', fontWeight: 800, border: '3px solid #ffffff' }}>
                    {name ? name.charAt(0).toUpperCase() : 'C'}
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
                <span style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '0.75rem', fontWeight: 900, padding: '4px 12px', borderRadius: '10px' }}>
                  CUSTOMER ACCOUNT
                </span>
                <h1 style={{ fontSize: '1.9rem', fontWeight: 800, margin: '6px 0 4px 0', color: '#ffffff' }}>{name || user?.email}</h1>
                <p style={{ fontSize: '0.9rem', color: '#cbd5e1', margin: '0 0 10px 0' }}>Registered Service Customer & Hirer</p>
                
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: '#ffffff', padding: '6px 14px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 800, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Upload size={14} />
                  <span>Upload New Profile Photo</span>
                </button>
              </div>

            </div>
          </div>

          {saved && (
            <div className="success-banner mb-3" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }}>
              <CheckCircle2 size={18} />
              <span>Profile and profile photo updated successfully!</span>
            </div>
          )}

          {error && <div className="error-banner mb-3">{error}</div>}

          {/* Profile Form */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '32px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Profile & Account Information</h2>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div className="form-row">
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                    <User size={16} color="#0284c7" />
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
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                    <Mail size={16} color="#0284c7" />
                    Email Address (Verified)
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#64748b' }}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                    <Phone size={16} color="#0284c7" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                    <Building size={16} color="#0284c7" />
                    Company / Property Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. WorkMatch Enterprise Customer"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                    <MapPin size={16} color="#0284c7" />
                    Office / Service Address
                  </label>
                  <input
                    type="text"
                    placeholder="Street, City, Pincode"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                    <FileText size={16} color="#0284c7" />
                    Business / Property Type
                  </label>
                  <input
                    type="text"
                    placeholder="Residential Owner / Commercial Construction"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-teal" style={{ padding: '14px', fontSize: '1rem', fontWeight: 800, marginTop: '10px' }} disabled={loading}>
                {loading ? 'Saving Changes...' : 'Save Profile & Photo Changes'}
              </button>
            </form>
          </div>

    </PortalLayout>
  );
};
