'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ClockLoader from '@/components/ClockLoader';
import { api } from '@/lib/client-api';
import { formatDate } from '@/lib/format';
import { whatsappLink } from '@/lib/whatsapp';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'interested', label: 'Interested' },
  { value: 'completed', label: 'Completed' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'closed', label: 'Closed' },
];

export default function AdminEnquiriesPage() {
  const [filter, setFilter] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await api(`/api/enquiries${filter ? `?status=${filter}` : ''}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(e, status) {
    setBusyId(e._id);
    try {
      await api(`/api/enquiries/${e._id}`, { method: 'PATCH', body: { status } });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function remove(e) {
    if (!window.confirm(`Delete the enquiry from ${e.name}?`)) return;
    setBusyId(e._id);
    try {
      await api(`/api/enquiries/${e._id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }

  }

  async function setNotes(e) {
    const adminNotes = window.prompt('Follow-up notes', e.adminNotes || '');
    if (adminNotes === null) return;
    setBusyId(e._id);
    try {
      await api(`/api/enquiries/${e._id}`, { method: 'PATCH', body: { adminNotes } });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function setFollowUp(e, value) {
    setBusyId(e._id);
    try {
      await api(`/api/enquiries/${e._id}`, {
        method: 'PATCH',
        body: { followUpAt: value ? new Date(value).toISOString() : null },
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  const counts = data?.counts || {};
  const total = (counts.new || 0) + (counts.read || 0) + (counts.replied || 0);

  return (
    <>
      <PageHeader title="Enquiries" description="Track customer conversations, follow-ups and recorded outcomes." />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter enquiries">
        {FILTERS.map((f) => {
          const n = f.value ? counts[f.value] || 0 : total;
          const active = filter === f.value;
          return (
            <button
              key={f.label}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
                active ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand bg-white hover:border-bronze'
              }`}
            >
              {f.label} ({n})
            </button>
          );
        })}
      </div>

      {error && <div className="mb-5"><Notice>{error}</Notice></div>}

      {loading && !data ? (
        <div className="flex justify-center py-20">
          <ClockLoader />
        </div>
      ) : data?.enquiries.length === 0 ? (
        <p className="card-admin text-center text-charcoal-soft">No enquiries here yet.</p>
      ) : (
        <ul className={`space-y-4 ${loading ? 'opacity-60' : ''}`}>
          {data?.enquiries.map((e) => {
            const wa = e.phone ? whatsappLink(e.phone.replace(/\D/g, ''), `Hello ${e.name}, thank you for your enquiry${e.productName ? ` about ${e.productName}` : ''}.`) : null;
            return (
              <li key={e._id} className="card-admin">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-medium">
                      {e.name}
                      <span className="ml-3 rounded-full bg-[#f3eedf] px-2.5 py-1 align-middle text-[0.6rem] uppercase tracking-wider text-[#92763f]">{e.status}</span>
                    </p>
                    <p className="mt-1 text-xs text-charcoal-soft">{formatDate(e.createdAt)}</p>
                  </div>
                  {e.productName && (
                    <p className="border border-sand bg-cream px-3 py-1.5 text-xs">
                      About: <strong className="font-medium">{e.productName}</strong>
                    </p>
                  )}
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{e.message}</p>
                {e.adminNotes && (
                  <p className="mt-3 border-l-2 border-bronze bg-cream px-3 py-2 text-xs text-charcoal-soft">
                    Follow-up: {e.adminNotes}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-2 text-charcoal-soft">
                    Follow-up
                    <input
                      type="date"
                      value={e.followUpAt ? new Date(e.followUpAt).toISOString().slice(0, 10) : ''}
                      onChange={(event) => setFollowUp(e, event.target.value)}
                      className="border border-sand bg-white px-2 py-1.5 text-xs"
                      aria-label={`Follow-up date for ${e.name}`}
                    />
                  </label>
                  <label className="flex items-center gap-2 text-charcoal-soft">
                    Status
                    <select value={e.status} onChange={(event) => setStatus(e, event.target.value)} className="border border-sand bg-white px-2 py-1.5 text-xs">
                      {['new', 'contacted', 'interested', 'completed', 'rejected', 'closed', 'read', 'replied'].map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </label>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-sand pt-4 text-sm">
                  <a href={`mailto:${e.email}`} className="btn-outline btn-sm gap-1.5">
                    <Mail size={14} /> {e.email}
                  </a>
                  {e.phone && (
                    <a href={`tel:${e.phone.replace(/[^\d+]/g, '')}`} className="btn-outline btn-sm gap-1.5">
                      <Phone size={14} /> {e.phone}
                    </a>
                  )}
                  {wa && (
                    <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm gap-1.5">
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  )}
                  <span className="flex-1" />
                  <button type="button" disabled={busyId === e._id} onClick={() => setNotes(e)} className="btn-outline btn-sm">
                    Follow-up note
                  </button>
                  <button type="button" disabled={busyId === e._id} onClick={() => remove(e)} className="p-2 hover:text-red-700 disabled:opacity-50" aria-label={`Delete enquiry from ${e.name}`}>
                    <Trash2 size={17} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
