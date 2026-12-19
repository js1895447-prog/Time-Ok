import Link from 'next/link';
import WishlistGrid from '@/components/WishlistGrid';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Wishlist',
  description: 'View and manage your saved Time OK decor products.',
};

export default function WishlistPage() {
  return (
    <section className="border-b border-sand bg-cream/50 py-16 sm:py-20">
      <div className="container-x">
        <p className="eyebrow">Saved pieces</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">Your Wishlist</h1>
        <p className="mt-4 max-w-xl text-charcoal-soft">
          Your favourites are stored on this device for quick access.
        </p>
        <WishlistGrid />
        <Link href="/collection" className="btn-outline mt-10">
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
