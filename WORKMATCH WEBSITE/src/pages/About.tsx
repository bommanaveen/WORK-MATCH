import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, HeartHandshake, CheckCircle2 } from 'lucide-react';
import './pages.css';

export const About: React.FC = () => {
  return (
    <div className="public-page-wrapper">
      {/* Page Hero */}
      <section className="about-hero-section" style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '60px 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, margin: '0 0 16px 0', color: '#ffffff' }}>About WorkMatch</h1>
          <p style={{ fontSize: '1.15rem', color: '#cbd5e1', maxWidth: '680px', margin: '0 auto 24px auto', lineHeight: 1.6 }}>
            Connecting homeowners and businesses with background-checked, verified local service professionals and skilled trade workers.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/workers" className="btn btn-teal" style={{ padding: '12px 28px', fontSize: '1rem', fontWeight: 700 }}>Find Workers</Link>
            <Link to="/register?role=worker" className="btn btn-outline" style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)', padding: '12px 28px', fontSize: '1rem', fontWeight: 700 }}>Join as Worker</Link>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section style={{ padding: '60px 0', background: '#ffffff' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', alignItems: 'center' }}>
          <div>
            <span style={{ color: '#008080', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.85rem' }}>Our Mission</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0f172a', margin: '12px 0 20px 0' }}>Empowering Local Service Economy with Trust & Integrity</h2>
            <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '16px', fontSize: '1rem' }}>
              WorkMatch was founded to solve the fragmentation in the skilled labor and home services market. We empower tradespeople—plumbers, electricians, AC technicians, carpenters, and painters—by providing them direct access to jobs and fair earnings.
            </p>
            <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '24px', fontSize: '1rem' }}>
              For homeowners and contractors, WorkMatch guarantees transparent pricing, verified identity checks, and seamless job tracking with secure OTP completion.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, color: '#1e293b' }}>
                <CheckCircle2 size={20} color="#008080" />
                <span>100% Background Verified Technicians</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, color: '#1e293b' }}>
                <CheckCircle2 size={20} color="#008080" />
                <span>Transparent Upfront Pricing with Cash & Digital Payments</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, color: '#1e293b' }}>
                <CheckCircle2 size={20} color="#008080" />
                <span>Secure 4-Digit Job Completion OTP Verification</span>
              </div>
            </div>
          </div>

          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '24px', padding: '36px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Why WorkMatch?</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Verified Professionals</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>Every worker undergoes identity and document checks before accepting jobs.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Clock size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Instant On-Demand Booking</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>Book immediate emergency services or schedule convenient time slots.</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fff8e6', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <HeartHandshake size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Guaranteed Satisfaction</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>Customer protection and dedicated support for every completed order.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Stats Banner */}
      <section style={{ padding: '48px 0', background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#008080' }}>10,000+</div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600, marginTop: '4px' }}>Happy Customers</div>
          </div>
          <div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#008080' }}>5,000+</div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600, marginTop: '4px' }}>Verified Workers</div>
          </div>
          <div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#008080' }}>50+</div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600, marginTop: '4px' }}>Service Categories</div>
          </div>
          <div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: '#008080' }}>4.8 ★</div>
            <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600, marginTop: '4px' }}>Average Rating</div>
          </div>
        </div>
      </section>
    </div>
  );
};
