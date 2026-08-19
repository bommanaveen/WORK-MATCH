import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserCheck, Calendar, Key, CheckCircle2, Briefcase, Send, DollarSign } from 'lucide-react';
import './pages.css';

export const HowItWorks: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'customer' | 'worker'>('customer');

  return (
    <div className="public-page-wrapper">
      {/* Hero Header */}
      <section style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '54px 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 12px 0', color: '#ffffff' }}>How WorkMatch Works</h1>
          <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '600px', margin: '0 auto 24px auto' }}>
            Simple, transparent, and secure process for both Customers hiring services and Workers completing jobs.
          </p>

          {/* Customer / Worker Selector Pills */}
          <div style={{ display: 'inline-flex', background: 'rgba(255,255,255,0.1)', padding: '6px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.2)' }}>
            <button 
              onClick={() => setActiveTab('customer')} 
              style={{ padding: '10px 24px', borderRadius: '24px', border: 'none', background: activeTab === 'customer' ? '#009688' : 'transparent', color: '#ffffff', fontWeight: 800, cursor: 'pointer', fontSize: '0.92rem' }}
            >
              For Customers (Hiring)
            </button>
            <button 
              onClick={() => setActiveTab('worker')} 
              style={{ padding: '10px 24px', borderRadius: '24px', border: 'none', background: activeTab === 'worker' ? '#009688' : 'transparent', color: '#ffffff', fontWeight: 800, cursor: 'pointer', fontSize: '0.92rem' }}
            >
              For Workers (Earning)
            </button>
          </div>
        </div>
      </section>

      {/* Customer Workflow Steps */}
      {activeTab === 'customer' && (
        <section style={{ padding: '60px 0', background: '#ffffff' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '40px' }}>4 Steps to Get Your Job Done</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <Search size={24} />
                </div>
                <div style={{ background: '#008080', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>1</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>1. Search & Select</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Search 50+ categories (AC, Plumbing, Electrical) or browse top rated local technicians.</p>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <Calendar size={24} />
                </div>
                <div style={{ background: '#0284c7', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>2</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>2. Schedule & Book</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Pick your preferred date and time slot. Select Cash on Service or Online Payment.</p>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#fff8e6', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <Key size={24} />
                </div>
                <div style={{ background: '#d97706', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>3</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>3. Track & OTP Code</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Track live status. Share your secure 4-digit OTP with worker when job is finished.</p>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <CheckCircle2 size={24} />
                </div>
                <div style={{ background: '#16a34a', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>4</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>4. Review & Book Again</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Rate your service provider 5-stars and rebook anytime with 1-click.</p>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <Link to="/categories" className="btn btn-teal" style={{ padding: '14px 32px', fontSize: '1rem', fontWeight: 800 }}>Browse Categories & Book Now</Link>
            </div>
          </div>
        </section>
      )}

      {/* Worker Workflow Steps */}
      {activeTab === 'worker' && (
        <section style={{ padding: '60px 0', background: '#ffffff' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '40px' }}>4 Steps to Start Earning</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <UserCheck size={24} />
                </div>
                <div style={{ background: '#008080', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>1</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>1. Register & Verify</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Create your profile, select your trade skills (AC, Plumbing), & upload verification ID.</p>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <Briefcase size={24} />
                </div>
                <div style={{ background: '#0284c7', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>2</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>2. Accept Bookings</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Receive direct customer bookings or apply for open contractor job tenders.</p>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#fff8e6', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <Send size={24} />
                </div>
                <div style={{ background: '#d97706', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>3</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>3. Service & Enter OTP</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Navigate to GPS location, complete the service, and verify customer's 4-digit OTP.</p>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <DollarSign size={24} />
                </div>
                <div style={{ background: '#16a34a', color: '#ffffff', width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '-32px auto 16px auto' }}>4</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>4. Instant Bank Cashout</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Receive payments in your wallet and request 1-click cashouts directly to your bank account.</p>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <Link to="/register?role=worker" className="btn btn-teal" style={{ padding: '14px 32px', fontSize: '1rem', fontWeight: 800 }}>Join WorkMatch as Worker</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
