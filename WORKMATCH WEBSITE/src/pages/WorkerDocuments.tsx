import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Upload, FileText, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { PortalLayout } from '../components/PortalLayout';
import './WorkerPortal.css';

export const WorkerDocuments: React.FC = () => {
  const navigate = useNavigate();
  const [docType, setDocType] = useState('aadhaar');
  const [file, setFile] = useState<File | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([
    { id: 1, type: 'Aadhaar Card', status: 'verified', filename: 'aadhaar_card_front.pdf', date: '2026-07-15' },
    { id: 2, type: 'Trade Certificate (Electrical)', status: 'verified', filename: 'electrical_license.pdf', date: '2026-07-16' },
  ]);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Please select a document file to upload.');
      return;
    }
    setUploading(true);
    setTimeout(() => {
      const newDoc = {
        id: Date.now(),
        type: docType === 'aadhaar' ? 'Aadhaar Card' : docType === 'pan' ? 'PAN Card' : docType === 'license' ? 'Trade License' : 'Certification',
        status: 'pending',
        filename: file.name,
        date: new Date().toISOString().split('T')[0]
      };
      setUploadedDocs(prev => [newDoc, ...prev]);
      setSuccessMsg('Document uploaded successfully! Under verification by admin.');
      setFile(null);
      setUploading(false);
    }, 1200);
  };

  return (
    <PortalLayout role="worker">
          <Link 
            to="/worker/dashboard" 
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

        <div style={{ background: 'linear-gradient(135deg, #008080 0%, #004d61 100%)', color: '#ffffff', padding: '32px', borderRadius: '24px', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#e6f7f5', color: '#009688', fontSize: '0.75rem', fontWeight: 900, padding: '4px 12px', borderRadius: '12px', marginBottom: '8px' }}>
            <ShieldCheck size={14} /> WORKER KYC VERIFICATION
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '4px 0 6px 0', color: '#ffffff' }}>Documents & Identity Verification</h1>
          <p style={{ color: '#cbd5e1', fontSize: '0.95rem', margin: 0 }}>
            Upload government ID and trade licenses to get the "Verified Pro" badge on your profile.
          </p>
        </div>

        {successMsg && (
          <div className="success-banner mb-3" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Upload Form */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '16px' }}>Upload New Verification Document</h2>

          <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group">
              <label>Document Type</label>
              <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                <option value="aadhaar">Aadhaar Card (National ID)</option>
                <option value="pan">PAN Card (Tax Identification)</option>
                <option value="license">Trade License / Certification</option>
                <option value="certificate">Experience Certificate</option>
              </select>
            </div>

            <div className="form-group">
              <label>Select File (PDF, JPG, PNG)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.png,.jpeg"
                onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                style={{ padding: '12px', border: '1px dashed #009688', borderRadius: '12px', background: '#f8fafc' }}
              />
            </div>

            <button type="submit" className="btn btn-teal" style={{ padding: '14px', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} disabled={uploading}>
              <Upload size={18} />
              <span>{uploading ? 'Uploading Document...' : 'Submit Document for Verification'}</span>
            </button>
          </form>
        </div>

        {/* Uploaded Documents Status Feed */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '20px' }}>Your Uploaded Documents</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {uploadedDocs.map((doc: any) => (
              <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid #f1f5f9', borderRadius: '14px', background: '#f8fafc' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#e6f7f5', color: '#009688', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={22} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2px 0' }}>{doc.type}</h4>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{doc.filename} • Uploaded on {doc.date}</span>
                  </div>
                </div>

                <div>
                  {doc.status === 'verified' ? (
                    <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.8rem', fontWeight: 800, padding: '6px 14px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={14} /> Verified
                    </span>
                  ) : (
                    <span style={{ background: '#fef3c7', color: '#d97706', fontSize: '0.8rem', fontWeight: 800, padding: '6px 14px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={14} /> Pending Review
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
    </PortalLayout>
  );
};
