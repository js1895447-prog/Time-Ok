'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/client-api';
import { Spinner } from '@/components/ClockLoader';

export default function EnquiryForm({ defaultMessage = '', productId = '', productName = '' }) {
  const [values, setValues] = useState({ name: '', email: '', phone: '', message: defaultMessage, website: '' });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    setStatus('loading');
    setErrors({});
    setFormError('');
    try {
      await api('/api/enquiries', {
        method: 'POST',
        body: { ...values, productId: productId || undefined, productName: productName || undefined },
      });
      setStatus('success');
      setValues({ name: '', email: '', phone: '', message: '', website: '' });
    } catch (err) {
      setErrors(err.fields || {});
      setFormError(err.message);
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center border border-sand bg-white px-6 py-14 text-center" role="status">
        <CheckCircle2 size={44} strokeWidth={1.25} className="text-bronze" />
        <h3 className="mt-5 text-3xl">Thank you!</h3>
        <p className="mt-3 max-w-sm text-charcoal-soft">
          Your enquiry has been received. We’ll get back to you as soon as possible.
        </p>
        <button type="button" onClick={() => setStatus('idle')} className="btn-outline btn-sm mt-8">
          Send another enquiry
        </button>
      </div>
    );
  }

  const field = (id, label, props = {}) => (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        value={values[id]}
        onChange={set(id)}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        className="input"
        {...props}
      />
      {errors[id] && (
        <p id={`${id}-error`} className="field-error">
          {errors[id]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 border border-sand bg-white p-6 sm:p-8">
      {productName && (
        <p className="border-l-2 border-bronze bg-cream px-4 py-3 text-sm">
          Enquiry about: <strong className="font-medium">{productName}</strong>
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {field('name', 'Your name', { type: 'text', autoComplete: 'name', required: true })}
        {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel' })}
      </div>
      {field('email', 'Email address', { type: 'email', autoComplete: 'email', required: true })}
      <div>
        <label htmlFor="message" className="label">
          Your message
        </label>
        <textarea
          id="message"
          rows={5}
          value={values.message}
          onChange={set('message')}
          required
          aria-invalid={Boolean(errors.message)}
          className="input resize-y"
          placeholder="Tell us what you are looking for…"
        />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from people, tempting to bots */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
        </label>
      </div>

      {formError && status === 'error' && (
        <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {formError}
        </p>
      )}

      <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
        {status === 'loading' ? (
          <>
            <Spinner /> Sending…
          </>
        ) : (
          'Send Enquiry'
        )}
      </button>
    </form>
  );
}
