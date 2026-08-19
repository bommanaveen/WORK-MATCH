import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Calendar, Plus, MessageSquare, User } from 'lucide-react';
import '../pages/MyBookings.css';

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const path = location.pathname;

  return (
    <nav className="bottom-nav-bar">
      <Link to="/" className={`bottom-nav-item ${path === '/' ? 'active' : ''}`}>
        <Home size={20} />
        <span>Home</span>
      </Link>

      <Link to="/my-bookings" className={`bottom-nav-item ${path === '/my-bookings' || path === '/bookings' ? 'active' : ''}`}>
        <Calendar size={20} />
        <span>Bookings</span>
      </Link>

      <Link to="/categories" className="bottom-nav-item center-action">
        <div className="center-fab-btn" title="Book Service">
          <Plus size={28} />
        </div>
        <span style={{ marginTop: '-4px' }}>Book Service</span>
      </Link>

      <Link to="/chat" className={`bottom-nav-item ${path === '/chat' ? 'active' : ''}`}>
        <MessageSquare size={20} />
        <span>Messages</span>
      </Link>

      <Link to="/profile" className={`bottom-nav-item ${path === '/profile' ? 'active' : ''}`}>
        <User size={20} />
        <span>Profile</span>
      </Link>
    </nav>
  );
};
