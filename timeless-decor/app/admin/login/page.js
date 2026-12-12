'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { api } from '@/lib/client-api';
import { Spinner } from '@/components/ClockLoader';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFields({});
    try {
      await api('/api/auth/login', { method: 'POST', body: { email, password } });
      router.replace('/admin');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setFields(err.fields || {});
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream/60 px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center border border-bronze/50 text-bronze">
            <Lock size={22} strokeWidth={1.4} />
          </span>
          <h1 className="mt-5 text-4xl">Admin sign in</h1>
          <p className="mt-2 text-sm text-charcoal-soft">Only the website owner can manage products and enquiries.</p>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5 border border-sand bg-white p-7 sm:p-9">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
            />
            {fields.email && <p className="field-error">{fields.email}</p>}
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
            />
            {fields.password && <p className="field-error">{fields.password}</p>}
          </div>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? (
              <>
                <Spinner /> Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-charcoal-soft">
          <a href="/" className="underline underline-offset-4 hover:text-bronze">
            ← Back to website
          </a>
        </p>
      </div>
    </main>
  );
}
