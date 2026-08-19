import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroWorkerImg from '../assets/hero_worker_banner.png';
import plumbingImg from '../assets/plumbing_service.png';
import electricalImg from '../assets/electrical_service.png';
import cleaningImg from '../assets/cleaning_service.png';
import carpentryImg from '../assets/carpentry_service.png';
import applianceImg from '../assets/appliance_service.png';
import paintingImg from '../assets/painting_service.png';
import './Home.css';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [locationInput, setLocationInput] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchInput) params.append('category', searchInput);
    if (locationInput) params.append('location', locationInput);
    navigate(`/workers?${params.toString()}`);
  };

  const categories = [
    {
      id: 'plumbing',
      name: 'Plumbing',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v7m0 0H8M12 10h8m-8 0v10m-3-1h6" />
        </svg>
      ),
    },
    {
      id: 'electrical',
      name: 'Electrical',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      ),
    },
    {
      id: 'cleaning',
      name: 'Cleaning',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v10M12 12a5 5 0 015 5H7a5 5 0 015-5z" />
        </svg>
      ),
    },
    {
      id: 'carpentry',
      name: 'Carpentry',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      ),
    },
    {
      id: 'appliance',
      name: 'Appliance Repair',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <circle cx="12" cy="13" r="4" />
          <circle cx="12" cy="7" r="1" />
        </svg>
      ),
    },
    {
      id: 'painting',
      name: 'Painting',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="3" width="14" height="6" rx="1" />
          <path d="M18 6h2v6a2 2 0 0 1-2 2h-6v6" />
        </svg>
      ),
    },
    {
      id: 'home_appliances',
      name: 'Home Appliances',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <line x1="4" y1="10" x2="20" y2="10" />
          <circle cx="12" cy="15" r="2" />
        </svg>
      ),
    },
    {
      id: 'drivers',
      name: 'Drivers',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="10" r="3" />
          <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
        </svg>
      ),
    },
    {
      id: 'more',
      name: 'More',
      svg: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="5" cy="12" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="19" cy="12" r="1.5" />
        </svg>
      ),
    },
  ];

  const popularServices = [
    {
      id: 1,
      title: 'Plumbing',
      category: 'plumbing',
      rating: 4.8,
      reviewsCount: 320,
      startingPrice: '₹299',
      image: plumbingImg,
    },
    {
      id: 2,
      title: 'Electrical Repair',
      category: 'electrical',
      rating: 4.7,
      reviewsCount: 280,
      startingPrice: '₹299',
      image: electricalImg,
    },
    {
      id: 3,
      title: 'Home Cleaning',
      category: 'cleaning',
      rating: 4.8,
      reviewsCount: 450,
      startingPrice: '₹399',
      image: cleaningImg,
    },
    {
      id: 4,
      title: 'Carpentry',
      category: 'carpentry',
      rating: 4.6,
      reviewsCount: 210,
      startingPrice: '₹349',
      image: carpentryImg,
    },
    {
      id: 5,
      title: 'Appliance Repair',
      category: 'appliance',
      rating: 4.7,
      reviewsCount: 190,
      startingPrice: '₹299',
      image: applianceImg,
    },
    {
      id: 6,
      title: 'Painting',
      category: 'painting',
      rating: 4.6,
      reviewsCount: 150,
      startingPrice: '₹199',
      image: paintingImg,
    },
  ];

  return (
    <div className="home-page-exact">
      
      {/* 1. HERO SECTION */}
      <section className="hero-exact-section">
        <div className="container hero-exact-grid">
          
          {/* Left Text & Combined Search Card */}
          <div className="hero-left-content">
            
            {/* Customer Trust Overlap Avatars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=60" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #ffffff', objectFit: 'cover' }} alt="User" />
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=60" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #ffffff', objectFit: 'cover', marginLeft: '-8px' }} alt="User" />
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=60" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #ffffff', objectFit: 'cover', marginLeft: '-8px' }} alt="User" />
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=60" style={{ width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #ffffff', objectFit: 'cover', marginLeft: '-8px' }} alt="User" />
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                ⭐ Trusted by 10,000+ happy customers
              </span>
            </div>

            <h1 className="hero-heading-exact">
              Find trusted workers <br />
              for your <span style={{ color: '#009087' }}>home services</span>
            </h1>

            <p className="hero-subtitle-exact">
              WorkMatch connects you with verified and skilled professionals for all your home service needs. Quick. Reliable. Affordable.
            </p>

            {/* Checkmark List */}
            <div className="hero-check-row">
              <div className="check-bullet">
                <span className="bullet-circle" style={{ background: '#e6f4f3', color: '#009087' }}>✓</span> Verified Professionals
              </div>
              <div className="check-bullet">
                <span className="bullet-circle" style={{ background: '#e6f4f3', color: '#009087' }}>✓</span> Secure & Reliable
              </div>
              <div className="check-bullet">
                <span className="bullet-circle" style={{ background: '#e6f4f3', color: '#009087' }}>✓</span> Affordable Pricing
              </div>
            </div>

            {/* Combined Search Bar Card */}
            <form className="search-bar-exact-card" onSubmit={handleSearch}>
              <div className="search-input-col">
                <span className="search-icon-symbol" style={{ color: '#009087', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </span>
                <input
                  type="text"
                  placeholder="Enter your location"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  className="search-inner-input"
                />
              </div>

              <div className="search-bar-v-line"></div>

              <div className="search-input-col flex-2">
                <span className="search-icon-symbol" style={{ color: '#009087', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <input
                  type="text"
                  placeholder="Search for services (e.g. plumber, electrician...)"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="search-inner-input"
                />
              </div>

              <button type="submit" className="btn btn-search-teal" style={{ background: '#008087' }}>
                Search
              </button>
            </form>
          </div>

          {/* Right Banner Image & Circular Backdrop & Floating Stats Widget */}
          <div className="hero-right-banner-wrapper" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: '480px', position: 'relative' }}>
            {/* Background Teal Circular backdrop */}
            <div style={{ position: 'absolute', width: '370px', height: '370px', borderRadius: '50%', background: '#008087', left: '8%', bottom: '20px', zIndex: 1 }}></div>
            
            <img
              src={heroWorkerImg}
              alt="Skilled Worker"
              style={{ height: '460px', zIndex: 2, objectFit: 'contain', position: 'relative', marginRight: '80px' }}
            />

            {/* Overlaid Floating Stat Card */}
            <div className="floating-stat-widget" style={{ position: 'absolute', right: '0', top: '60px', zIndex: 3, width: '220px', background: '#ffffff', borderRadius: '20px', padding: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="widget-row" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="widget-icon-bg bg-blue" style={{ width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyItems: 'center', background: '#e0f2fe', color: '#0284c7', padding: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
                <div className="widget-text">
                  <div className="widget-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>10,000+</div>
                  <div className="widget-label" style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Happy Customers</div>
                </div>
              </div>

              <div className="widget-row" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="widget-icon-bg bg-teal" style={{ width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyItems: 'center', background: '#e6f4f3', color: '#008087', padding: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <div className="widget-text">
                  <div className="widget-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>5,000+</div>
                  <div className="widget-label" style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Verified Workers</div>
                </div>
              </div>

              <div className="widget-row" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="widget-icon-bg bg-teal-light" style={{ width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyItems: 'center', background: '#e6f4f3', color: '#008087', padding: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                </div>
                <div className="widget-text">
                  <div className="widget-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>50+</div>
                  <div className="widget-label" style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Services</div>
                </div>
              </div>

              <div className="widget-row" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="widget-icon-bg bg-yellow" style={{ width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyItems: 'center', background: '#fff8e6', color: '#f59e0b', padding: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#f59e0b"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div className="widget-text">
                  <div className="widget-num" style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f172a' }}>4.8</div>
                  <div className="widget-label" style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>Average Rating</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES & HOW IT WORKS SIDE-BY-SIDE */}
      <section className="middle-exact-section">
        <div className="container middle-exact-grid">
          
          {/* Left Block: Popular Categories */}
          <div className="categories-exact-block">
            <div className="section-title-row">
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Popular Categories</h3>
              <Link to="/categories" className="link-view-all" style={{ color: '#008087' }}>
                View all ›
              </Link>
            </div>

            <div className="categories-pill-grid">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="cat-pill-card"
                  onClick={() => cat.id === 'more' ? navigate('/categories') : navigate(`/workers?category=${cat.id}`)}
                >
                  <div className="cat-icon-circle" style={{ background: '#e6f4f3', color: '#008087' }}>{cat.svg}</div>
                  <span className="cat-title-text" style={{ fontSize: '0.82rem', fontWeight: 700 }}>{cat.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Block: How It Works */}
          <div className="how-exact-block" id="how-it-works">
            <div className="section-title-row">
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>How It Works</h3>
              <Link to="/how-it-works" className="link-view-all" style={{ color: '#008087' }}>
                View all ›
              </Link>
            </div>

            <div className="steps-exact-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              {/* Step 1 */}
              <div className="step-item-exact" style={{ flex: 1 }}>
                <div className="badge-step-number" style={{ background: '#008087' }}>1</div>
                <div className="step-icon-bg" style={{ background: '#e6f4f3', color: '#008087' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 12h6"/><path d="M9 16h6"/></svg>
                </div>
                <h5 style={{ fontSize: '0.85rem', fontWeight: 800, margin: '0 0 2px 0' }}>Choose Service</h5>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Select the service you need</p>
              </div>

              {/* Dotted Arrow */}
              <div className="step-dotted-arrow" style={{ alignSelf: 'center', color: '#cbd5e1' }}>
                <svg width="24" height="10" viewBox="0 0 40 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 6H34M34 6L29 1M34 6L29 11" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round"/>
                </svg>
              </div>

              {/* Step 2 */}
              <div className="step-item-exact" style={{ flex: 1 }}>
                <div className="badge-step-number" style={{ background: '#008087' }}>2</div>
                <div className="step-icon-bg" style={{ background: '#e6f4f3', color: '#008087' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <h5 style={{ fontSize: '0.85rem', fontWeight: 800, margin: '0 0 2px 0' }}>Find Worker</h5>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Browse and choose trusted workers</p>
              </div>

              {/* Dotted Arrow */}
              <div className="step-dotted-arrow" style={{ alignSelf: 'center', color: '#cbd5e1' }}>
                <svg width="24" height="10" viewBox="0 0 40 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 6H34M34 6L29 1M34 6L29 11" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round"/>
                </svg>
              </div>

              {/* Step 3 */}
              <div className="step-item-exact" style={{ flex: 1 }}>
                <div className="badge-step-number" style={{ background: '#008087' }}>3</div>
                <div className="step-icon-bg" style={{ background: '#e6f4f3', color: '#008087' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><circle cx="12" cy="15" r="2"/></svg>
                </div>
                <h5 style={{ fontSize: '0.85rem', fontWeight: 800, margin: '0 0 2px 0' }}>Book & Schedule</h5>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Pick a time and confirm booking</p>
              </div>

              {/* Dotted Arrow */}
              <div className="step-dotted-arrow" style={{ alignSelf: 'center', color: '#cbd5e1' }}>
                <svg width="24" height="10" viewBox="0 0 40 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 6H34M34 6L29 1M34 6L29 11" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round"/>
                </svg>
              </div>

              {/* Step 4 */}
              <div className="step-item-exact" style={{ flex: 1 }}>
                <div className="badge-step-number" style={{ background: '#008087' }}>4</div>
                <div className="step-icon-bg" style={{ background: '#e6f4f3', color: '#008087' }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>
                </div>
                <h5 style={{ fontSize: '0.85rem', fontWeight: 800, margin: '0 0 2px 0' }}>Relax & Enjoy</h5>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0 }}>Get the job done with satisfaction</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. POPULAR SERVICES GRID WITH WORKER/SERVICE IMAGES */}
      <section className="services-exact-section" style={{ borderTop: '1px solid #f1f5f9', padding: '48px 0' }}>
        <div className="container">
          <div className="section-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Popular Services</h3>
            <Link to="/workers" className="link-view-all" style={{ color: '#008087' }}>
              View all ›
            </Link>
          </div>

          <div className="services-exact-grid">
            {popularServices.map((service) => (
              <div key={service.id} className="service-exact-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div className="service-img-container" style={{ height: '140px', overflow: 'hidden' }}>
                  <img src={service.image} alt={service.title} className="service-img-file" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div className="service-content-box" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
                  <h4 className="service-title-text" style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{service.title}</h4>
                  <div className="service-rating-line" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#64748b' }}>
                    <span className="star-icon" style={{ color: '#f59e0b' }}>★</span> {service.rating} ({service.reviewsCount})
                  </div>
                  <div className="service-starting-price" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                    Starting from {service.startingPrice}
                  </div>
                  <button
                    className="btn btn-book-teal"
                    onClick={() => navigate(`/workers?category=${service.category}`)}
                    style={{ marginTop: 'auto', background: '#008087', color: '#ffffff', width: '100%', padding: '8px', fontSize: '0.85rem', fontWeight: 800, borderRadius: '8px', border: 'none', cursor: 'pointer' }}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SAFETY PRIORITY BANNER */}
      <section style={{ padding: '0 0 48px 0', background: '#ffffff' }}>
        <div className="container">
          <div style={{ background: '#e6f4f3', borderRadius: '20px', padding: '28px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', border: '1px solid #ccebe8' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#008087', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', flexShrink: 0 }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  <polyline points="9 11 11 13 15 9"/>
                </svg>
              </div>
              <div>
                <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#032534', margin: '0 0 4px 0' }}>Your safety is our priority</h4>
                <p style={{ fontSize: '0.88rem', color: '#475569', margin: 0, fontWeight: 600 }}>All workers are background verified and rated by real customers.</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.92rem', color: '#032534', fontWeight: 800 }}>Need help finding the right service?</span>
              <button 
                onClick={() => navigate('/contact')}
                style={{ background: '#008087', color: '#ffffff', padding: '12px 24px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.9rem', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0, 128, 135, 0.2)', transition: 'all 0.2s' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
                  <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
                </svg>
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM FEATURE BAR */}
      <section style={{ background: '#032534', color: '#ffffff', padding: '24px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#009087', display: 'flex', alignItems: 'center' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>100%</h5>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, fontWeight: 600 }}>Verified Workers</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#009087', display: 'flex', alignItems: 'center' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>Secure</h5>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, fontWeight: 600 }}>Payments</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#009087', display: 'flex', alignItems: 'center' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
                <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
              </svg>
            </div>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>24/7</h5>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, fontWeight: 600 }}>Customer Support</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#009087', display: 'flex', alignItems: 'center' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <polyline points="9 11 11 13 15 9"/>
              </svg>
            </div>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 900, color: '#ffffff', margin: 0 }}>Satisfaction</h5>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, fontWeight: 600 }}>Guaranteed</p>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};
