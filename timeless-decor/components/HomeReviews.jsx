import { Star } from 'lucide-react';

export default function HomeReviews({ reviews }) {
  if (!reviews?.length) return null;
  return (
    <section className="section border-t border-sand/60 bg-ivory" aria-labelledby="home-reviews-title">
      <div className="container-x">
        <div className="border-b border-sand pb-6">
          <p className="eyebrow">From real customers</p>
          <h2 id="home-reviews-title" className="section-title">In their homes</h2>
        </div>
        <ul className="mt-10 grid gap-px bg-sand md:grid-cols-3">
          {reviews.map((review) => (
            <li key={review._id} className="bg-white p-7">
              <div className="flex gap-1 text-bronze" aria-label={`${review.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={14} fill={star <= review.rating ? 'currentColor' : 'none'} />)}
              </div>
              <p className="mt-5 text-sm leading-relaxed text-charcoal-soft">{review.comment}</p>
              <p className="mt-5 text-xs uppercase tracking-wider">{review.name}{review.verified ? ' · Enquiry verified' : ''}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
