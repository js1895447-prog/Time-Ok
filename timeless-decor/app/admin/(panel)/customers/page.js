'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ClockLoader from '@/components/ClockLoader';
import { api } from '@/lib/client-api';
import { formatDate } from '@/lib/format';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/customers')
      .then((data) => setCustomers(data.customers || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Customers" description="Customer contacts and enquiry history derived only from real enquiries." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      {loading ? (
        <div className="flex justify-center py-20"><ClockLoader /></div>
      ) : customers.length === 0 ? (
        <p className="card-admin text-center text-charcoal-soft">No customer enquiries yet.</p>
      ) : (
        <ul className="space-y-4">
          {customers.map((customer) => (
            <li key={customer._id} className="card-admin">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/admin/customers/${encodeURIComponent(customer._id)}`} className="text-lg font-medium hover:text-bronze">{customer.name}</Link>
                  <p className="mt-1 text-xs text-charcoal-soft">Last enquiry {formatDate(customer.lastEnquiryAt)} · {customer.enquiryCount} {customer.enquiryCount === 1 ? 'enquiry' : 'enquiries'}</p>
                </div>
                <span className="border border-sand px-2 py-1 text-[0.65rem] uppercase tracking-wider">{customer.statuses?.includes('new') ? 'Has new enquiry' : 'Up to date'}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`mailto:${customer._id}`} className="btn-outline btn-sm gap-1.5"><Mail size={14} /> {customer._id}</a>
                {customer.phone && <a href={`tel:${customer.phone.replace(/[^\d+]/g, '')}`} className="btn-outline btn-sm gap-1.5"><Phone size={14} /> {customer.phone}</a>}
                <Link href="/admin/enquiries" className="btn-primary btn-sm gap-1.5"><MessageCircle size={14} /> View enquiries</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
