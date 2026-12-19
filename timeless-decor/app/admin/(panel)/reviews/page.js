'use client';

import { useCallback, useEffect, useState } from 'react';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ClockLoader from '@/components/ClockLoader';
import { api } from '@/lib/client-api';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api('/api/reviews/admin');
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function update(review, status) {
    try {
      await api(`/api/reviews/${review._id}`, { method: 'PATCH', body: { status } });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(review) {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await api(`/api/reviews/${review._id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader title="Reviews" description="Approve, reject or delete customer review submissions." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      {loading ? (
        <div className="flex justify-center py-20"><ClockLoader /></div>
      ) : reviews.length === 0 ? (
        <p className="card-admin text-center text-charcoal-soft">No review submissions yet.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id} className="card-admin">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-medium">{review.name} · {review.rating}/5</p>
                  <p className="mt-1 text-xs text-charcoal-soft">{review.email} · {review.product?.name || 'Unknown product'} · {review.verified ? 'Enquiry verified' : 'Not verified'}</p>
                </div>
                <span className="h-fit border border-sand px-2 py-1 text-[0.65rem] uppercase tracking-wider">{review.status}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed">{review.comment}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {review.status !== 'approved' && <button type="button" onClick={() => update(review, 'approved')} className="btn-primary btn-sm">Approve</button>}
                {review.status !== 'rejected' && <button type="button" onClick={() => update(review, 'rejected')} className="btn-outline btn-sm">Reject</button>}
                {review.status !== 'pending' && <button type="button" onClick={() => update(review, 'pending')} className="btn-outline btn-sm">Move to pending</button>}
                <button type="button" onClick={() => remove(review)} className="ml-auto p-2 text-charcoal-soft hover:text-red-700">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
