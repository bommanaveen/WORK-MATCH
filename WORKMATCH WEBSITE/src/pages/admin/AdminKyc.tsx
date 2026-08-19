import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '../../components/AdminLayout';
import { useWorkers } from '../../hooks/useWorkers';
import api from '../../api/api';
import { Loader } from '../../components/Loader';
import { ShieldAlert, Search, Eye, X, FileText, CheckCircle2 } from 'lucide-react';
import './AdminPages.css';

export const AdminKyc: React.FC = () => {
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);

  // 1. Fetch Documents list (since role is admin, the viewset returns all documents)
  const { data: allDocs, isLoading: docsLoading } = useQuery({
    queryKey: ['adminDocumentsList'],
    queryFn: async () => {
      const res = await api.get('/workers/documents/');
      return Array.isArray(res.data) ? res.data : res.data?.results || [];
    }
  });

  // 2. Fetch workers to cross-reference names
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();

  const isLoading = docsLoading || workersLoading;

  if (isLoading) return <Loader />;

  const documents = Array.isArray(allDocs) ? allDocs : [];
  const workers = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];

  const getWorkerName = (userId: number) => {
    const w = workers.find((item: any) => item.user === userId || item.user?.id === userId);
    return w ? w.user_name || w.user?.name : `User ID #${userId}`;
  };

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'aadhaar': return 'Aadhaar Card';
      case 'pan': return 'PAN Card';
      case 'license': return 'Driving License';
      case 'certificate': return 'Professional Certificate';
      default: return 'Other ID / Document';
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          KYC & Identity Verification Ledger
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Audit technicians' government-issued credentials, certificates, and verify compliance files.
        </p>
      </div>

      <div className="admin-details-grid">
        {/* Documents list table */}
        <div className="admin-table-container" style={{ margin: 0 }}>
          <div className="admin-table-actions">
            <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
              Total Uploaded Compliance Files: {documents.length}
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Document ID</th>
                <th>Technician</th>
                <th>Credential Type</th>
                <th>Status</th>
                <th>Uploaded Date</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc: any) => (
                <tr 
                  key={doc.id} 
                  style={{ 
                    cursor: 'pointer',
                    background: selectedDoc?.id === doc.id ? '#f1f5f9' : 'transparent' 
                  }}
                  onClick={() => setSelectedDoc(doc)}
                >
                  <td style={{ fontWeight: 800 }}>#KYC-{doc.id}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{getWorkerName(doc.user)}</td>
                  <td style={{ fontWeight: 700 }}>{getDocTypeLabel(doc.document_type)}</td>
                  <td>
                    <span className={`admin-status-pill ${doc.verification_status || 'pending'}`}>
                      {doc.verification_status || 'Pending'}
                    </span>
                  </td>
                  <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                    {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : 'Recently'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Verification preview and decision board */}
        <div className="admin-panel">
          {selectedDoc ? (
            <div>
              <div className="admin-widget-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 className="admin-widget-title">Verification Viewer</h3>
                <button 
                  onClick={() => setSelectedDoc(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* API GAP BANNER FOR VERIFICATION ACTIONS */}
              <div className="api-gap-banner">
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span>
                  <strong className="api-gap-badge">Backend API Required</strong>
                  Approving/rejecting documents is restricted in REST. Update status directly via the{' '}
                  <a 
                    href="http://localhost:8000/admin/workers/document/" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="django-admin-link"
                  >
                    Django Admin documents panel
                  </a>.
                </span>
              </div>

              <div className="admin-info-list" style={{ marginBottom: '24px' }}>
                <div className="admin-info-item">
                  <span className="admin-info-label">Technician Owner</span>
                  <span className="admin-info-value">{getWorkerName(selectedDoc.user)}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Credential Name</span>
                  <span className="admin-info-value">{getDocTypeLabel(selectedDoc.document_type)}</span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">Verification Status</span>
                  <span className="admin-info-value" style={{ textTransform: 'capitalize' }}>
                    {selectedDoc.verification_status || 'Pending Review'}
                  </span>
                </div>
                <div className="admin-info-item">
                  <span className="admin-info-label">File Preview Link</span>
                  <span className="admin-info-value">
                    <a 
                      href={selectedDoc.file ? (selectedDoc.file.startsWith('/media/') ? `http://127.0.0.1:8000${selectedDoc.file}` : selectedDoc.file) : '#'} 
                      target="_blank" 
                      rel="noreferrer"
                      style={{ color: '#0d9488', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'underline' }}
                    >
                      <FileText size={16} />
                      <span>Download / Open Document File</span>
                    </a>
                  </span>
                </div>
              </div>

              {/* Graphical Preview Container */}
              <div style={{ border: '2px dashed #cbd5e1', borderRadius: '12px', background: '#f8fafc', padding: '30px 10px', textAlign: 'center', color: '#64748b' }}>
                <FileText size={48} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>Document Preview Window</div>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block', marginTop: '2px' }}>
                  Click the download link above to view file details in a secure window.
                </span>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748b', padding: '40px 0' }}>
              <CheckCircle2 size={32} style={{ marginBottom: '12px', color: '#cbd5e1' }} />
              <span>Select an uploaded identity document to perform compliance audits and check previews.</span>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
