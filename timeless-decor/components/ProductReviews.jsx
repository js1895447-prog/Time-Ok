'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '@/lib/client-api';

export default function ProductReviews({ product }) {
  const [data, setData] = useState({ reviews: [], average: 0, count: 0 });
  const [values, setValues] = useState({ name: '', email: '', rating: 5, comment: '' });
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    fetch(`/api/reviews?productId=${product._id}`)
      .then((response) => response.ok ? response.json() : null)
      .then((result) => result && setData(result))
      .catch(() => {});
  }, [product._id]);

  async function submit(event) {
    event.preventDefault();
    setStatus('loading');
    try {
      await api('/api/reviews', {
        method: 'POST',
        body: { ...values, productId: product._id },
      });
      setStatus('success');
      setValues({ name: '', email: '', rating: 5, comment: '' });
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className="section border-t border-sand/60" aria-labelledby="reviews-title">
      <div className="container-x grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <p className="eyebrow">Customer feedback</p>
          <h2 id="reviews-title" className="mt-3 text-3xl sm:text-4xl">Reviews & ratings</h2>
          <div className="mt-5 flex items-end gap-3">
            <span className="font-serif text-5xl">{data.average || '0.0'}</span>
            <span className="pb-2 text-sm text-charcoal-soft">{data.count} approved {data.count === 1 ? 'review' : 'reviews'}</span>
          </div>
          {data.reviews.length === 0 ? (
            <p className="mt-8 border border-dashed border-sand px-5 py-10 text-charcoal-soft">No approved reviews yet.</p>
          ) : (
            <ul className="mt-8 divide-y divide-sand border-y border-sand">
              {data.reviews.map((review) => (
                <li key={review._id} className="py-6">
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={15} fill={star <= review.rating ? 'currentColor' : 'none'} className="text-bronze" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed">{review.comment}</p>
                  <p className="mt-3 text-xs uppercase tracking-wider text-charcoal-soft">
                    {review.name}{review.verified ? ' · Enquiry verified' : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={submit} className="h-fit border border-sand bg-white p-6 sm:p-8 lg:col-span-2">
          <h3 className="text-2xl">Write a review</h3>
          {status === 'success' ? (
            <p role="status" className="mt-5 bg-cream p-4 text-sm">Thank you. Your review will appear after approval.</p>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <label className="label" htmlFor="review-name">Name</label>
                <input id="review-name" className="input" required value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="review-email">Email</label>
                <input id="review-email" type="email" className="input" required value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="review-rating">Rating</label>
                <select id="review-rating" className="input" value={values.rating} onChange={(e) => setValues({ ...values, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="review-comment">Review</label>
                <textarea id="review-comment" className="input resize-y" rows={5} required value={values.comment} onChange={(e) => setValues({ ...values, comment: e.target.value })} />
              </div>
              {status === 'error' && <p className="text-sm text-red-700">Please check the details and try again.</p>}
              <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
                {status === 'loading' ? 'Submitting…' : 'Submit for review'}
              </button>
              <p className="text-xs text-charcoal-soft">Verified labels are shown only when a matching product enquiry is found.</p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
