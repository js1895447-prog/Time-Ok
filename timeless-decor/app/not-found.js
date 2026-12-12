import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-4xl sm:text-5xl">This page has run out of time</h1>
      <p className="mt-4 max-w-md text-charcoal-soft">The page you are looking for doesn’t exist or has moved.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/collection" className="btn-outline">
          View collection
        </Link>
      </div>
    </main>
  );
}
