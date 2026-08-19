import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '../../components/AdminLayout';
import { useWorkers } from '../../hooks/useWorkers';
import api from '../../api/api';
import { Loader } from '../../components/Loader';
import { Star, ShieldAlert } from 'lucide-react';
import './AdminPages.css';

export const AdminReviews: React.FC = () => {
  // 1. Fetch Reviews list
  const { data: allReviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['adminReviewsList'],
    queryFn: async () => {
      const res = await api.get('/reviews/');
      return Array.isArray(res.data) ? res.data : res.data?.results || [];
    }
  });

  // 2. Fetch workers to map names
  const { data: allWorkers, isLoading: workersLoading } = useWorkers();

  const isLoading = reviewsLoading || workersLoading;

  if (isLoading) return <Loader />;

  const reviews = Array.isArray(allReviews) ? allReviews : [];
  const workers = Array.isArray(allWorkers) ? allWorkers : (allWorkers as any)?.results || [];

  const getWorkerName = (workerUserId: number) => {
    const w = workers.find((item: any) => item.user === workerUserId || item.user?.id === workerUserId);
    return w ? w.user_name || w.user?.name : `Technician #${workerUserId}`;
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
          Technician Ratings & Feedback Ledger
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Monitor customer service quality ratings, worker comments, and feedback loops.
        </p>
      </div>

      <div className="admin-table-container">
        <div className="admin-table-actions">
          <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
            Total Verified Service Reviews: {reviews.length}
          </div>
        </div>

        {reviews.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Review ID</th>
                <th>Reviewed Technician</th>
                <th>Reviewer Client</th>
                <th>Rating Scale</th>
                <th>Feedback Comment</th>
                <th>Review Date</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((rev: any) => (
                <tr key={rev.id}>
                  <td style={{ fontWeight: 800 }}>#REV-{rev.id}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{getWorkerName(rev.reviewed_user)}</td>
                  <td>{rev.reviewer_name || `Client #${rev.reviewer}`}</td>
                  <td style={{ fontWeight: 800, color: '#eab308' }}>
                    {Array.from({ length: Math.round(Number(rev.rating) || 5) }).map((_, i) => '★').join('')}
                    <span style={{ color: '#94a3b8', marginLeft: '4px', fontSize: '0.78rem' }}>({rev.rating})</span>
                  </td>
                  <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontStyle: 'italic' }}>
                    "{rev.comment || 'Excellent service!'}"
                  </td>
                  <td style={{ color: '#64748b', fontSize: '0.82rem' }}>
                    {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : 'Recently'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            <Star size={36} style={{ color: '#cbd5e1', marginBottom: '12px' }} />
            <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>No Service Reviews Saved</div>
            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Service feedback ratings will display here as they are filed by customers.
            </span>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
