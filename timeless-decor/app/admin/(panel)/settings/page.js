'use client';

import { useEffect, useState } from 'react';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ImageUploader from '@/components/admin/ImageUploader';
import ClockLoader, { Spinner } from '@/components/ClockLoader';
import { api } from '@/lib/client-api';

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type, text }
  const [errors, setErrors] = useState({});

  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState(null);
  const [pwErrors, setPwErrors] = useState({});

  useEffect(() => {
    api('/api/settings')
      .then(({ settings: s }) =>
        setForm({
          businessName: s.businessName || '',
          tagline: s.tagline || '',
          whatsappNumber: s.whatsappNumber || '',
          phone: s.phone || '',
          email: s.email || '',
          address: s.address || '',
          currency: s.currency || '₹',
          foundedYear: s.foundedYear || '',
          aboutText: s.aboutText || '',
          heroImage: s.heroImage || null,
          aboutImage: s.aboutImage || null,
          social: { instagram: '', facebook: '', pinterest: '', youtube: '', ...(s.social || {}) },
        })
      )
      .catch((e) => setMessage({ type: 'error', text: e.message }));
  }, []);

  if (!form) {
    return (
      <>
        <PageHeader title="Settings" />
        {message ? <Notice>{message.text}</Notice> : (
          <div className="flex justify-center py-20">
            <ClockLoader />
          </div>
        )}
      </>
    );
  }

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const setSocial = (k, v) => setForm((f) => ({ ...f, social: { ...f.social, [k]: v } }));
  const err = (k) => errors[k] && <p className="field-error">{errors[k]}</p>;

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setErrors({});
    try {
      const { settings } = await api('/api/settings', { method: 'PUT', body: form });
      setForm((f) => ({ ...f, whatsappNumber: settings.whatsappNumber || '' }));
      setMessage({ type: 'success', text: 'Settings saved. Your website has been updated.' });
    } catch (e2) {
      setMessage({ type: 'error', text: e2.message });
      setErrors(e2.fields || {});
    } finally {
      setSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwSaving(true);
    setPwMessage(null);
    setPwErrors({});
    try {
      await api('/api/auth/password', { method: 'POST', body: pw });
      setPw({ current: '', next: '' });
      setPwMessage({ type: 'success', text: 'Password updated.' });
    } catch (e2) {
      setPwMessage({ type: 'error', text: e2.message });
      setPwErrors(e2.fields || {});
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Your business details, WhatsApp number and website images. These appear across the website." />
      {message && <div className="mb-6"><Notice type={message.type}>{message.text}</Notice></div>}

      <form onSubmit={save} noValidate className="space-y-8">
        <section className="card-admin space-y-5">
          <h2 className="text-2xl">Business</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="businessName" className="label">
                Business name *
              </label>
              <input id="businessName" className="input" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} required />
              {err('businessName')}
            </div>
            <div>
              <label htmlFor="foundedYear" className="label">
                Year established
              </label>
              <input id="foundedYear" type="number" className="input" value={form.foundedYear} onChange={(e) => set('foundedYear', e.target.value)} placeholder="e.g. 1998" />
              {err('foundedYear')}
            </div>
          </div>
          <div>
            <label htmlFor="tagline" className="label">
              Tagline (shown in the footer)
            </label>
            <input id="tagline" className="input" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={160} />
          </div>
          <div>
            <label htmlFor="aboutText" className="label">
              About us text
            </label>
            <textarea id="aboutText" rows={6} className="input resize-y" value={form.aboutText} onChange={(e) => set('aboutText', e.target.value)} />
            {err('aboutText')}
          </div>
        </section>

        <section className="card-admin space-y-5">
          <h2 className="text-2xl">Contact & WhatsApp</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="whatsappNumber" className="label">
                WhatsApp business number
              </label>
              <input
                id="whatsappNumber"
                inputMode="tel"
                className="input"
                value={form.whatsappNumber}
                onChange={(e) => set('whatsappNumber', e.target.value)}
                placeholder="919876543210"
              />
              <p className="mt-1 text-xs text-charcoal-soft">Country code + number, no + or spaces. Customer enquiries are sent here.</p>
              {err('whatsappNumber')}
            </div>
            <div>
              <label htmlFor="phone" className="label">
                Phone number (shown on site)
              </label>
              <input id="phone" type="tel" className="input" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <input id="email" type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} />
              {err('email')}
            </div>
            <div>
              <label htmlFor="currency" className="label">
                Currency symbol
              </label>
              <input id="currency" className="input" value={form.currency} onChange={(e) => set('currency', e.target.value)} maxLength={4} />
            </div>
          </div>
          <div>
            <label htmlFor="address" className="label">
              Business location
            </label>
            <textarea id="address" rows={3} className="input resize-y" value={form.address} onChange={(e) => set('address', e.target.value)} />
          </div>
        </section>

        <section className="card-admin space-y-5">
          <h2 className="text-2xl">Social media</h2>
          <p className="-mt-2 text-sm text-charcoal-soft">Paste full links. Empty ones are hidden from the footer.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            {['instagram', 'facebook', 'pinterest', 'youtube'].map((k) => (
              <div key={k}>
                <label htmlFor={k} className="label">
                  {k}
                </label>
                <input id={k} type="url" className="input" value={form.social[k]} onChange={(e) => setSocial(k, e.target.value)} placeholder={`https://${k}.com/yourpage`} />
                {errors[`social.${k}`] && <p className="field-error">{errors[`social.${k}`]}</p>}
              </div>
            ))}
          </div>
        </section>

        <section className="card-admin space-y-6">
          <h2 className="text-2xl">Website images</h2>
          <div>
            <p className="label">Homepage hero image</p>
            <ImageUploader single images={form.heroImage ? [form.heroImage] : []} onChange={(i) => set('heroImage', i[0] || null)} hint="A wide, high-quality photo of an elegant interior with a wall clock works best (landscape, at least 1800px wide)." />
          </div>
          <div>
            <p className="label">About us image</p>
            <ImageUploader single images={form.aboutImage ? [form.aboutImage] : []} onChange={(i) => set('aboutImage', i[0] || null)} hint="A portrait photo of your shop, your family or your products." />
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              'Save settings'
            )}
          </button>
        </div>
      </form>

      <form onSubmit={changePassword} noValidate className="card-admin mt-10 max-w-xl space-y-5">
        <h2 className="text-2xl">Change password</h2>
        {pwMessage && <Notice type={pwMessage.type}>{pwMessage.text}</Notice>}
        <div>
          <label htmlFor="pw-current" className="label">
            Current password
          </label>
          <input id="pw-current" type="password" autoComplete="current-password" className="input" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          {pwErrors.current && <p className="field-error">{pwErrors.current}</p>}
        </div>
        <div>
          <label htmlFor="pw-next" className="label">
            New password (min 8 characters)
          </label>
          <input id="pw-next" type="password" autoComplete="new-password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          {pwErrors.next && <p className="field-error">{pwErrors.next}</p>}
        </div>
        <button type="submit" disabled={pwSaving} className="btn-outline btn-sm">
          {pwSaving ? (
            <>
              <Spinner /> Updating…
            </>
          ) : (
            'Update password'
          )}
        </button>
      </form>
    </>
  );
}
