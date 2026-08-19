import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createJob } from '../api/jobs';
import { useCategories } from '../hooks/useCategories';
import { 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Users, 
  Calendar, 
  CheckCircle2, 
  ArrowLeft, 
  FileText, 
  UploadCloud, 
  Send, 
  ShieldCheck, 
  Edit3, 
  DollarSign as CoinIcon, 
  Star,
  Award
} from 'lucide-react';
import { PortalLayout } from '../components/PortalLayout';
import './pages.css';

export const JobCreate: React.FC = () => {
  const navigate = useNavigate();
  const { data: categories } = useCategories();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('e.g. HITEC City, Hyderabad');
  const [salaryType, setSalaryType] = useState('fixed');
  const [budget, setBudget] = useState('1500');
  const [workersNeeded, setWorkersNeeded] = useState('1');
  const [jobType, setJobType] = useState('contract');
  const [experienceRequired, setExperienceRequired] = useState('none');
  const [startDate, setStartDate] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location || !budget) {
      setError('Please fill in all required fields marked with *');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const payload: any = {
        title,
        description,
        location,
        salary_type: salaryType,
        budget: Number(budget),
        workers_needed: Number(workersNeeded),
        job_type: jobType,
        experience_required: experienceRequired,
        status: 'open',
      };
      if (category) payload.category = Number(category);
      if (startDate) payload.start_date = startDate;

      await createJob(payload);
      setSuccess(true);
      setTimeout(() => {
        navigate('/customer/jobs');
      }, 1500);
    } catch (err: any) {
      setError('Failed to post job. Please verify your inputs and backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalLayout role="customer">
        
        {/* Back Link */}
        <Link 
          to="/customer/jobs" 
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
            transition: 'all 0.15s ease',
            marginBottom: '16px'
          }}
          className="back-btn-hover"
        >
          <span>← Back to Jobs</span>
        </Link>

        {/* Compact Hero Banner */}
        <div 
          style={{ 
            background: 'linear-gradient(135deg, #032534 0%, #004d61 100%)', 
            color: '#ffffff', 
            padding: '24px 32px', 
            borderRadius: '16px', 
            marginBottom: '28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 8px 24px rgba(3, 37, 52, 0.15)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#008080', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
              <Briefcase size={28} color="#ffffff" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 4px 0', color: '#ffffff' }}>
                Post a New Job / Contract
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', margin: 0 }}>
                Share your job details and get skilled professionals to place their bids.
              </p>
            </div>
          </div>

          <div className="hero-badge-illustration" style={{ position: 'relative' }}>
            <svg width="130" height="95" viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Decorative Background Leaf Elements */}
              <path d="M10 70C20 50 40 40 40 40C40 40 30 70 10 70Z" fill="#38bdf8" opacity="0.3" />
              <path d="M110 75C100 55 80 45 80 45C80 45 90 75 110 75Z" fill="#10b981" opacity="0.3" />
              {/* Clipboard Paper Base */}
              <rect x="30" y="10" width="60" height="72" rx="6" fill="#ffffff" />
              <rect x="30" y="10" width="60" height="72" rx="6" stroke="#cbd5e1" strokeWidth="1.5" />
              {/* Clipboard Header Clip */}
              <rect x="46" y="6" width="28" height="8" rx="3" fill="#008080" />
              <circle cx="60" cy="10" r="2" fill="#ffffff" />
              {/* Row 1 User */}
              <circle cx="42" cy="24" r="4" fill="#64748b" />
              <rect x="50" y="23" width="30" height="3" rx="1.5" fill="#cbd5e1" />
              {/* Row 2 User */}
              <circle cx="42" cy="38" r="4" fill="#64748b" />
              <rect x="50" y="37" width="30" height="3" rx="1.5" fill="#cbd5e1" />
              {/* Row 3 User */}
              <circle cx="42" cy="52" r="4" fill="#64748b" />
              <rect x="50" y="51" width="30" height="3" rx="1.5" fill="#cbd5e1" />
              {/* Floating Plus Circle Badge */}
              <circle cx="78" cy="68" r="10" fill="#009087" />
              <path d="M78 63V73M73 68H83" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Success Banner */}
        {success && (
          <div className="success-banner mb-4" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '16px 20px', borderRadius: '12px', fontWeight: 700 }}>
            <CheckCircle2 size={20} />
            <span>Job contract posted successfully! Redirecting to Customer Dashboard...</span>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="error-banner mb-4" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '14px 18px', borderRadius: '12px', fontWeight: 600 }}>
            {error}
          </div>
        )}

        {/* 2-COLUMN DESKTOP LAYOUT */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '28px', alignItems: 'start' }}>
          
          {/* LEFT FORM PANEL */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '32px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* SECTION 1: JOB DETAILS */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '20px' }}>
                  <FileText size={20} color="#008080" />
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Job Details</h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {/* Job Title */}
                  <div className="form-group">
                    <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'block', fontSize: '0.9rem' }}>
                      Job Title <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Commercial AC Servicing & Installation for Office"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                    />
                  </div>

                  {/* Row 1: Trade Category + Location */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'block', fontSize: '0.9rem' }}>
                        Trade Category <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select 
                        value={category} 
                        onChange={(e) => setCategory(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', background: '#ffffff', outline: 'none' }}
                      >
                        <option value="">Select Category</option>
                        {(categories || []).map((cat: any) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <MapPin size={14} color="#008080" />
                        Job Location / City <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. HITEC City, Hyderabad"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                      />
                    </div>
                  </div>

                  {/* Row 2: Salary Type + Budget Amount */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <DollarSign size={14} color="#008080" />
                        Salary / Rate Type <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select 
                        value={salaryType} 
                        onChange={(e) => setSalaryType(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', background: '#ffffff', outline: 'none' }}
                      >
                        <option value="fixed">Fixed Price</option>
                        <option value="hourly">Hourly Rate</option>
                        <option value="daily">Daily Wage</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <DollarSign size={14} color="#008080" />
                        Budget Amount (₹) <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontWeight: 700 }}>₹</span>
                        <input
                          type="number"
                          required
                          placeholder="1500"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          style={{ width: '100%', padding: '12px 16px 12px 32px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Contract Type + Experience Required */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <Briefcase size={14} color="#008080" />
                        Job Contract Type <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select 
                        value={jobType} 
                        onChange={(e) => setJobType(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', background: '#ffffff', outline: 'none' }}
                      >
                        <option value="contract">Contract</option>
                        <option value="full_time">Full Time</option>
                        <option value="part_time">Part Time</option>
                        <option value="daily">Daily Wage</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <Award size={14} color="#008080" />
                        Experience Required
                      </label>
                      <select 
                        value={experienceRequired} 
                        onChange={(e) => setExperienceRequired(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', background: '#ffffff', outline: 'none' }}
                      >
                        <option value="none">No Experience Required</option>
                        <option value="1_2">1-2 Years Experience</option>
                        <option value="3_5">3-5 Years Experience</option>
                        <option value="5_plus">5+ Years Experience</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 4: Workers Needed + Expected Start Date */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <Users size={14} color="#008080" />
                        Workers Needed <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={workersNeeded}
                        onChange={(e) => setWorkersNeeded(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                      />
                    </div>

                    <div className="form-group">
                      <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem' }}>
                        <Calendar size={14} color="#008080" />
                        Expected Start Date <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', outline: 'none' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: JOB DESCRIPTION */}
              <div style={{ marginTop: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '20px' }}>
                  <Edit3 size={20} color="#008080" />
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Job Description</h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'block', fontSize: '0.9rem' }}>
                      Describe the job in detail <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <textarea
                      rows={5}
                      required
                      maxLength={1000}
                      placeholder="Provide detailed information about the work, requirements, materials (if any), etc."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      style={{ width: '100%', padding: '14px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem', color: '#0f172a', outline: 'none', lineHeight: 1.5 }}
                    />
                    <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
                      {description.length} / 1000
                    </div>
                  </div>

                  {/* Drag & Drop File Attachments Box */}
                  <div className="form-group">
                    <label style={{ fontWeight: 700, color: '#1e293b', marginBottom: '6px', display: 'block', fontSize: '0.9rem' }}>
                      Attachments (Optional)
                    </label>
                    <div 
                      style={{ 
                        border: '2px dashed #cbd5e1', 
                        background: '#f8fafc', 
                        borderRadius: '12px', 
                        padding: '24px', 
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      onClick={() => document.getElementById('file-upload-input')?.click()}
                    >
                      <UploadCloud size={32} color="#008080" style={{ margin: '0 auto 8px auto', display: 'block' }} />
                      <p style={{ fontWeight: 700, color: '#334155', margin: '0 0 4px 0', fontSize: '0.9rem' }}>
                        {attachment ? attachment.name : 'Drag & drop files here or click to browse'}
                      </p>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        {attachment ? `File selected (${(attachment.size / 1024).toFixed(1)} KB)` : 'Upload images, documents or any reference files (Max 5MB each)'}
                      </span>
                      <input
                        id="file-upload-input"
                        type="file"
                        accept="image/*,.pdf,.doc,.docx"
                        style={{ display: 'none' }}
                        onChange={(e) => setAttachment(e.target.files ? e.target.files[0] : null)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* FORM ACTION BUTTONS */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '1px solid #f1f5f9', marginTop: '12px' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => navigate('/customer/jobs')}
                  style={{ padding: '10px 24px', borderRadius: '10px', fontWeight: 700, color: '#475569', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
                >
                  Cancel
                </button>

                <button 
                  type="submit" 
                  className="btn btn-teal" 
                  disabled={loading}
                  style={{ padding: '12px 28px', borderRadius: '10px', fontWeight: 800, background: '#009087', color: '#ffffff', fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '8px', border: 'none', cursor: 'pointer' }}
                >
                  <span>{loading ? 'Posting Job...' : 'Post Job / Contract'}</span>
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT SIDEBAR */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* CARD 1: TIPS FOR BETTER RESPONSES */}
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px', marginBottom: '18px' }}>
                <span style={{ fontSize: '1.2rem' }}>💡</span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>Tips for Better Responses</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: '#008080', background: '#e6f4f3', padding: '6px', borderRadius: '8px', marginTop: '2px' }}>
                    <Edit3 size={16} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>Be Clear & Specific</h4>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.4 }}>Provide clear job details to get accurate bids.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: '#008080', background: '#e6f4f3', padding: '6px', borderRadius: '8px', marginTop: '2px' }}>
                    <CoinIcon size={16} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>Set a Realistic Budget</h4>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.4 }}>Competitive budget attracts more qualified professionals.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: '#008080', background: '#e6f4f3', padding: '6px', borderRadius: '8px', marginTop: '2px' }}>
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>Add Important Details</h4>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.4 }}>Mention materials, timeline, and special requirements.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <div style={{ color: '#008080', background: '#e6f4f3', padding: '6px', borderRadius: '8px', marginTop: '2px' }}>
                    <Star size={16} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>Review All Bids</h4>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0, lineHeight: 1.4 }}>Compare profiles, ratings and reviews before hiring.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 2: INFORMATIONAL MESSAGE */}
            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldCheck size={24} color="#0284c7" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: '0.84rem', color: '#0369a1', fontWeight: 600, margin: 0, lineHeight: 1.4 }}>
                Your job will be visible to verified professionals in your area.
              </p>
            </div>
          </div>
        </div>
    </PortalLayout>
  );
};
