'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 text-4xl">We couldn’t load this page</h1>
      <p className="mt-4 max-w-md text-charcoal-soft">
        Please try again in a moment. If the problem continues, the website owner should check the database connection.
      </p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-primary">
          Try again
        </button>
        <a href="/" className="btn-outline">
          Home
        </a>
      </div>
    </main>
  );
}
