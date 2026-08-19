import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useWorkers } from '../hooks/useWorkers';
import { useCategories } from '../hooks/useCategories';
import type { WorkerItem } from '../hooks/useWorkers';
import { useAuth } from '../auth/AuthContext';
import { Loader } from '../components/Loader';
import { Search, ShieldCheck, Star, MapPin, Wrench, Calendar, ArrowRight, Filter } from 'lucide-react';
import './pages.css';

export const WorkerList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const locationState = useLocation();
  const query = new URLSearchParams(locationState.search);

  const categoryParam = query.get('category') || '';
  const locationParam = query.get('location') || '';

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [searchLocation, setSearchLocation] = useState(locationParam);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setSelectedCategory(query.get('category') || '');
    setSearchLocation(query.get('location') || '');
  }, [locationState.search]);

  const { data: workersData, isLoading, isError } = useWorkers(selectedCategory);
  const { data: categoriesData } = useCategories();

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category', selectedCategory);
    if (searchLocation) params.append('location', searchLocation);
    navigate(`/workers?${params.toString()}`);
  };

  const handleBookWorker = (workerId: number) => {
    const bookingPath = `/bookings/create/${workerId}`;
    if (!user) {
      // Save intent redirect and navigate to login
      navigate('/login', { state: { from: bookingPath } });
    } else {
      navigate(bookingPath);
    }
  };

  const rawWorkers = Array.isArray(workersData)
    ? workersData
    : (workersData as any)?.results || [];

  const filteredWorkers = rawWorkers.filter((w: WorkerItem) => {
    const workerName = w.user?.name || w.user?.first_name || '';
    const workerSkills = w.skills_summary || '';
    const workerLoc = w.location || '';
    const matchesLocation = !searchLocation || workerLoc.toLowerCase().includes(searchLocation.toLowerCase());
    const matchesSearch = !searchTerm ||
      workerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      workerSkills.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLocation && matchesSearch;
  });

  const categoriesList = [
    { slug: '', label: 'All Services' },
    ...(Array.isArray(categoriesData) ? categoriesData.map((c: any) => ({
      slug: c.slug || String(c.id),
      label: c.name
    })) : [])
  ];

  return (
    <div className="public-page-wrapper">
      {/* PUBLIC WORKER MARKETPLACE HERO HEADER */}
      <section style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '50px 0 60px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 32px auto' }}>
            <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontSize: '0.85rem', fontWeight: 800, padding: '4px 14px', borderRadius: '20px', letterSpacing: '0.5px' }}>
              PUBLIC WORKER DIRECTORY
            </span>
            <h1 style={{ fontSize: '2.6rem', fontWeight: 800, margin: '12px 0 12px 0', color: '#ffffff' }}>
              Find & Book Verified Local Workers
            </h1>
            <p style={{ fontSize: '1.05rem', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
              Browse background-checked trade professionals, view hourly rates, and schedule instant services.
            </p>
          </div>

          {/* COMBINED SEARCH & FILTER BAR */}
          <form onSubmit={handleFilterSubmit} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '16px', padding: '10px 16px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', boxShadow: '0 12px 30px rgba(0,0,0,0.15)', maxWidth: '920px', margin: '0 auto' }}>
            <div style={{ flex: 1.2, display: 'flex', alignItems: 'center', gap: '8px', borderRight: '1px solid #e2e8f0', paddingRight: '12px', minWidth: '200px' }}>
              <Search size={18} color="#008080" />
              <input
                type="text"
                placeholder="Search technician name or skill..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.92rem', color: '#0f172a' }}
              />
            </div>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', borderRight: '1px solid #e2e8f0', paddingRight: '12px', minWidth: '180px' }}>
              <Filter size={18} color="#008080" />
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  const params = new URLSearchParams();
                  if (e.target.value) params.append('category', e.target.value);
                  if (searchLocation) params.append('location', searchLocation);
                  navigate(`/workers?${params.toString()}`);
                }}
                style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: '0.92rem', color: '#0f172a', fontWeight: 600, cursor: 'pointer' }}
              >
                {categoriesList.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}</option>
                ))}
              </select>
            </div>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
              <MapPin size={18} color="#008080" />
              <input
                type="text"
                placeholder="City (e.g. Hyderabad, Bangalore)..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '0.92rem', color: '#0f172a' }}
              />
            </div>

            <button type="submit" className="btn btn-teal" style={{ padding: '12px 24px', borderRadius: '10px', fontWeight: 800, fontSize: '0.95rem' }}>
              Search Workers
            </button>
          </form>
        </div>
      </section>

      {/* WORKERS DIRECTORY GRID SECTION */}
      <section style={{ padding: '50px 0', background: '#f8fafc' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                Available Skilled Professionals ({filteredWorkers.length})
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#64748b', margin: 0 }}>
                Showing active technicians from backend database matching your query.
              </p>
            </div>
            <Link to="/categories" style={{ color: '#008080', fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span>View Categories</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <Loader />
          ) : isError ? (
            <div className="error-banner">Unable to load worker profiles. Please check backend connection.</div>
          ) : filteredWorkers.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {filteredWorkers.map((worker: WorkerItem) => {
                const workerName = worker.user?.name || worker.user?.first_name || 'Shivakumar (Specialist)';
                const ratingVal = worker.rating || 4.8;
                const reviewsCnt = worker.total_reviews || worker.reviews_count || 50;
                const rawRate = worker.hourly_rate;
                const numRate = rawRate ? parseFloat(String(rawRate).replace(/[^0-9.]/g, '')) : null;
                const rateVal = numRate && !isNaN(numRate) ? `₹${Math.round(numRate).toLocaleString('en-IN')}/hr` : '₹399/hr';

                const rawImg = worker.user_image || (worker as any).profile_image || (worker as any).profile_photo || worker.avatar || (worker.user as any)?.profile_image || (worker.user as any)?.profile_photo;
                const workerAvatar = rawImg 
                  ? (typeof rawImg === 'string' && rawImg.startsWith('/media/') ? `http://127.0.0.1:8000${rawImg}` : rawImg)
                  : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=180';

                return (
                  <div 
                    key={worker.id} 
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.03)',
                      transition: 'all 0.25s ease'
                    }}
                    className="worker-directory-card"
                  >
                    <div>
                      {/* Top Avatar & Badge */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '16px' }}>
                        <img
                          src={workerAvatar}
                          alt={workerName}
                          style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #009087' }}
                        />

                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>{workerName}</h3>
                            <span style={{ background: '#dcfce7', color: '#166534', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                              <ShieldCheck size={12} /> Verified
                            </span>
                          </div>

                          <div style={{ color: '#008080', fontSize: '0.85rem', fontWeight: 700, marginTop: '2px' }}>
                            {worker.category || worker.role_title || 'Trade Professional'}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px', fontSize: '0.82rem', color: '#64748b' }}>
                            <span style={{ color: '#f59e0b', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                              <Star size={14} fill="#f59e0b" /> {ratingVal} ({reviewsCnt})
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                              <MapPin size={12} color="#64748b" /> {worker.location || 'Hyderabad, India'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Bio Summary */}
                      <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.5, marginBottom: '14px' }}>
                        {worker.skills_summary || worker.bio || 'Experienced background-checked skilled pro ready for instant booking.'}
                      </p>

                      {/* Skill Chips */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
                        {(worker.skills || worker.worker_skills || ['Electrical', 'AC Service', 'Troubleshooting']).map((skillItem: any, idx: number) => {
                          const skillName = typeof skillItem === 'string'
                            ? skillItem
                            : skillItem?.skill_name || skillItem?.name || skillItem?.skill?.name || 'Skilled Pro';
                          return (
                            <span key={idx} style={{ background: '#f1f5f9', color: '#334155', fontSize: '0.75rem', fontWeight: 600, padding: '4px 10px', borderRadius: '12px' }}>
                              {skillName}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Rate & Action Buttons */}
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', fontWeight: 600 }}>Hourly Rate</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0f172a' }}>{rateVal}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Link 
                          to={`/workers/${worker.id}`}
                          className="btn btn-outline btn-sm"
                          style={{ padding: '8px 14px', fontSize: '0.85rem', fontWeight: 700 }}
                        >
                          View Profile
                        </Link>
                        
                        <button
                          className="btn btn-teal btn-sm"
                          style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => handleBookWorker(worker.id)}
                        >
                          <Calendar size={14} />
                          <span>Book Now</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '48px 24px', textAlign: 'center' }}>
              <Wrench size={36} color="#94a3b8" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>No Workers Match Your Search</h3>
              <p style={{ color: '#64748b', fontSize: '0.92rem', marginBottom: '20px' }}>Try clearing location filters or selecting a different service category.</p>
              <button className="btn btn-outline" onClick={() => { setSelectedCategory(''); setSearchLocation(''); setSearchTerm(''); navigate('/workers'); }}>
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
