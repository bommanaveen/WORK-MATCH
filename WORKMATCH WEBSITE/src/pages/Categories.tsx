import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCategories } from '../hooks/useCategories';
import { Loader } from '../components/Loader';
import { 
  Search, 
  ChevronRight, 
  Wrench, 
  Briefcase, 
  Zap, 
  Hammer, 
  Paintbrush, 
  Sparkles, 
  Flame, 
  Droplet 
} from 'lucide-react';
import './pages.css';

export const Categories: React.FC = () => {
  const { data: categories, isLoading, isError } = useCategories();
  const navigate = useNavigate();
  const [searchFilter, setSearchFilter] = useState('');

  if (isLoading) return <Loader />;
  if (isError) return <div className="error-banner container my-4">Unable to load categories. Please check backend connection.</div>;

  const filtered = (categories || []).filter((cat: any) =>
    cat.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    (cat.description && cat.description.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  // Smart Category Icon Renderer
  const renderCategoryIcon = (catName: string, catIcon?: any) => {
    const nameLower = (catName || '').toLowerCase();
    
    // Check if icon is an emoji or image URL
    if (typeof catIcon === 'string' && (catIcon.length <= 4 || catIcon.startsWith('http') || catIcon.startsWith('data:'))) {
      return catIcon.startsWith('http') || catIcon.startsWith('data:') ? (
        <img src={catIcon} alt={catName} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
      ) : (
        <span>{catIcon}</span>
      );
    }

    // Match icons based on Category Name
    if (nameLower.includes('plumb')) return <Droplet size={24} color="#0284c7" />;
    if (nameLower.includes('electr')) return <Zap size={24} color="#d97706" />;
    if (nameLower.includes('carpent') || nameLower.includes('wood')) return <Hammer size={24} color="#b45309" />;
    if (nameLower.includes('paint')) return <Paintbrush size={24} color="#9333ea" />;
    if (nameLower.includes('clean')) return <Sparkles size={24} color="#16a34a" />;
    if (nameLower.includes('ac') || nameLower.includes('cool') || nameLower.includes('heat')) return <Flame size={24} color="#ef4444" />;
    
    return <Briefcase size={24} color="#008080" />;
  };

  return (
    <div className="public-page-wrapper">
      {/* Category Hero Banner */}
      <section style={{ background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', color: '#ffffff', padding: '54px 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.6rem', fontWeight: 800, margin: '0 0 12px 0', color: '#ffffff' }}>Explore Service Categories</h1>
          <p style={{ fontSize: '1.1rem', color: '#cbd5e1', maxWidth: '620px', margin: '0 auto 24px auto' }}>
            Find trusted, background-checked professionals for over 50+ specialized trade services.
          </p>

          {/* Search Box */}
          <div style={{ maxWidth: '520px', margin: '0 auto', position: 'relative' }}>
            <Search size={20} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search category (e.g. Plumbing, Electrical, AC Repair)..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 16px 14px 48px',
                borderRadius: '30px',
                border: 'none',
                fontSize: '0.95rem',
                outline: 'none',
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                color: '#0f172a'
              }}
            />
          </div>
        </div>
      </section>

      {/* Category Cards Grid */}
      <section style={{ padding: '60px 0', background: '#f8fafc' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
              All Categories ({filtered.length})
            </h2>
            <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>Showing available trade services</span>
          </div>

          {filtered.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
              {filtered.map((cat: any) => (
                <div
                  key={cat.id}
                  onClick={() => navigate(`/workers?category=${encodeURIComponent(cat.slug || cat.name.toLowerCase())}`)}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '16px',
                    padding: '24px',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                  className="category-directory-card"
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                      <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#e6f4f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {renderCategoryIcon(cat.name, cat.icon)}
                      </div>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#008080', background: '#e6f4f3', padding: '4px 10px', borderRadius: '12px' }}>
                        Verified Workers
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>{cat.name}</h3>
                    <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
                      {cat.description && !cat.description.includes('lorem') && !cat.description.includes('economy') 
                        ? cat.description 
                        : `Verified background-checked ${cat.name} specialists available for instant booking & service.`}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: '16px', color: '#008080', fontWeight: 700, fontSize: '0.9rem' }}>
                    <span>Find Workers</span>
                    <ChevronRight size={18} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '48px 24px', textAlign: 'center', color: '#64748b' }}>
              <Wrench size={40} style={{ margin: '0 auto 12px auto', display: 'block', opacity: 0.4 }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>No Categories Found</h3>
              <p style={{ fontSize: '0.9rem', margin: 0 }}>There are no categories matching your query in the database.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
