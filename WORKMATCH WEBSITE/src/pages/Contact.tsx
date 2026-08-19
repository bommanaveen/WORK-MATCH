import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock } from 'lucide-react';
import './pages.css';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="public-page-wrapper">
      {/* Header */}
      <section style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '54px 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 12px 0', color: '#ffffff' }}>Contact WorkMatch Support</h1>
          <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '600px', margin: '0 auto' }}>
            Have questions or need assistance with a booking? Our dedicated support team is here 24/7.
          </p>
        </div>
      </section>

      {/* Main Form & Contact Info */}
      <section style={{ padding: '60px 0', background: '#ffffff' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '48px' }}>
          {/* Left Info Cards */}
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px' }}>Get in Touch</h2>
            <p style={{ color: '#64748b', lineHeight: 1.6, marginBottom: '32px' }}>
              Whether you are a homeowner looking for service assistance or a worker needing help with registration, reach out to us anytime.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#e6f4f3', color: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 2px 0' }}>Head Office</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>WorkMatch Tech Hub, HITEC City, Hyderabad, India</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Phone size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 2px 0' }}>Toll-Free Support Line</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>+91 1800-WORK-MATCH (24/7 Helpline)</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#fff8e6', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Mail size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 2px 0' }}>Email Address</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>support@workmatch.com</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Clock size={22} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 2px 0' }}>Support Hours</h4>
                  <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>24 Hours / 7 Days a Week</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Contact Form Card */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '32px' }}>
            {!submitted ? (
              <>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Send Us a Message</h3>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. Anand Kumar" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      required 
                      placeholder="you@example.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Subject</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="How can we help you?" 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Message Details</label>
                    <textarea 
                      required 
                      rows={4}
                      placeholder="Describe your inquiry..." 
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-teal w-full" style={{ padding: '14px', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <Send size={16} />
                    <span>Send Message</span>
                  </button>
                </form>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
                  <MessageSquare size={32} />
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>Thank You!</h3>
                <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Your message has been received. Our support team will get back to you shortly.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
