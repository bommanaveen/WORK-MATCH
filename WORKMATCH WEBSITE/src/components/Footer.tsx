import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner">
          {/* Brand Info */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <div className="footer-logo-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M3 6L7.5 18L12 10L16.5 18L21 6" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="footer-brand-text">Work<span>Match</span></span>
            </Link>
            <p className="footer-desc">
              WorkMatch connects you with verified local service professionals and skilled trade workers. Secure, reliable, and transparent.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="footer-links-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/workers">Find Workers</Link></li>
              <li><Link to="/jobs">Find Jobs</Link></li>
              <li><Link to="/categories">Service Categories</Link></li>
              <li><a href="#how-it-works">How It Works</a></li>
            </ul>
          </div>

          {/* Service Categories */}
          <div className="footer-col">
            <h4>Categories</h4>
            <ul className="footer-links-list">
              <li><Link to="/workers?category=plumbing">Plumbing</Link></li>
              <li><Link to="/workers?category=electrical">Electrical</Link></li>
              <li><Link to="/workers?category=ac">AC Repair</Link></li>
              <li><Link to="/workers?category=carpentry">Carpentry</Link></li>
              <li><Link to="/workers?category=painting">Painting</Link></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="footer-col" id="contact">
            <h4>Contact Support</h4>
            <div className="contact-info-list">
              <div className="contact-item">
                <MapPin size={18} color="#38bdf8" />
                <span>Hyderabad & Major Cities, India</span>
              </div>
              <div className="contact-item">
                <Phone size={18} color="#38bdf8" />
                <span>+91 1800-WORK-MATCH</span>
              </div>
              <div className="contact-item">
                <Mail size={18} color="#38bdf8" />
                <span>support@workmatch.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} WorkMatch Inc. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
            <a href="#security">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
