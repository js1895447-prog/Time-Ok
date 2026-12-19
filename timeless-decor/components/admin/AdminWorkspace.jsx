'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Download, Plus, Save, Trash2 } from 'lucide-react';
import ImageUploader from '@/components/admin/ImageUploader';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ClockLoader from '@/components/ClockLoader';
import { api } from '@/lib/client-api';
import { formatDate, formatPrice } from '@/lib/format';

const today = () => new Date().toISOString().slice(0, 10);
const toIsoStart = (value) => new Date(`${value}T00:00:00.000Z`).toISOString();

function useAdminData(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setData(await api(url)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [url]);
  useEffect(() => { load(); }, [load]);
  return { data, setData, loading, error, setError, load };
}

function WorkspaceFrame({ title, description, children, actions }) {
  return (
    <>
      <PageHeader title={title} description={description}>{actions}</PageHeader>
      {children}
    </>
  );
}

function LoadingOrError({ loading, error, empty = false, children }) {
  if (loading) return <div className="flex justify-center py-16"><ClockLoader /></div>;
  if (error) return <Notice>{error}</Notice>;
  if (empty) return <div className="rounded-sm border border-dashed border-[#ded7c9] bg-white p-10 text-center text-sm text-[#817b70]">No records yet.</div>;
  return children;
}

function StatCards({ items }) {
  return (
    <ul className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <li key={label} className="rounded-sm border border-[#e9e3d8] bg-white p-4">
          <p className="text-[0.62rem] uppercase tracking-[0.12em] text-[#777164]">{label}</p>
          <p className="mt-2 font-serif text-3xl">{Number(value || 0).toLocaleString('en-IN')}</p>
        </li>
      ))}
    </ul>
  );
}

function InventoryPage({ mode }) {
  const url = mode === 'history' ? '/api/admin/inventory?view=history' : `/api/admin/inventory?view=${mode === 'low-stock' ? 'low' : 'overview'}`;
  const { data, loading, error, setError, load } = useAdminData(url);
  const [drafts, setDrafts] = useState({});
  const [busy, setBusy] = useState('');
  const [success, setSuccess] = useState('');

  async function updateStock(event, product) {
    event.preventDefault();
    const draft = drafts[product._id] || {};
    setBusy(product._id);
    setError('');
    setSuccess('');
    try {
      await api('/api/admin/inventory', {
        method: 'PATCH',
        body: { productId: product._id, quantity: Number(draft.quantity ?? product.stock ?? 0), reason: draft.reason || '' },
      });
      setSuccess(`Inventory updated for ${product.name}.`);
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }

  if (mode === 'history') {
    return (
      <WorkspaceFrame title="Stock History" description="Auditable stock additions, adjustments and recorded sales.">
        <LoadingOrError loading={loading} error={error} empty={!data?.history?.length}>
          <div className="overflow-x-auto rounded-sm border border-[#e9e3d8] bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#e9e3d8] bg-[#faf9f6] text-[0.62rem] uppercase tracking-wider text-[#777164]">
                <tr>{['Date', 'Product', 'Movement', 'Before → After', 'Reason', 'Administrator'].map((head) => <th key={head} className="px-4 py-3 font-medium">{head}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[#eee9df]">
                {(data?.history || []).map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3 text-xs">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3">{item.product?.name || 'Deleted product'}</td>
                    <td className={`px-4 py-3 text-xs uppercase ${item.change < 0 ? 'text-red-700' : 'text-emerald-700'}`}>{item.type} {item.change > 0 ? '+' : ''}{item.change}</td>
                    <td className="px-4 py-3 text-xs">{item.quantityBefore} → {item.quantityAfter}</td>
                    <td className="max-w-64 px-4 py-3 text-xs text-[#777164]">{item.reason}</td>
                    <td className="px-4 py-3 text-xs">{item.recordedBy?.name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LoadingOrError>
      </WorkspaceFrame>
    );
  }

  const totals = data?.totals || {};
  const rows = data?.products || [];
  return (
    <WorkspaceFrame title={mode === 'low-stock' ? 'Low Stock' : 'Stock Overview'} description="Update stock with a reason; every change is recorded in stock history.">
      {success && <div className="mb-4"><Notice type="success">{success}</Notice></div>}
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <StatCards items={[
        ['Units in stock', totals.totalUnits],
        ['Active products', totals.activeProducts],
        ['Out of stock', totals.outOfStock],
        ['Below threshold', totals.lowStock],
      ]} />
      {loading ? <LoadingOrError loading /> : rows.length === 0 ? (
        <LoadingOrError empty />
      ) : (
        <div className="overflow-x-auto rounded-sm border border-[#e9e3d8] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#e9e3d8] bg-[#faf9f6] text-[0.62rem] uppercase tracking-wider text-[#777164]">
              <tr>{['Product', 'Model', 'On hand', 'Threshold', 'Update quantity', 'Reason'].map((head) => <th key={head} className="px-4 py-3 font-medium">{head}</th>)}<th className="px-4 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-[#eee9df]">
              {rows.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-xs text-[#777164]">{product.modelNumber || '—'}</td>
                  <td className="px-4 py-3">{product.stock || 0}</td>
                  <td className="px-4 py-3 text-xs">{product.lowStockThreshold ?? 5}</td>
                  <td className="px-4 py-3">
                    <input type="number" min="0" value={drafts[product._id]?.quantity ?? product.stock ?? 0} onChange={(e) => setDrafts((value) => ({ ...value, [product._id]: { ...value[product._id], quantity: e.target.value } }))} className="w-24 border border-[#e3ddcf] px-2 py-2 text-sm" aria-label={`Quantity for ${product.name}`} />
                  </td>
                  <td className="px-4 py-3">
                    <input value={drafts[product._id]?.reason ?? ''} onChange={(e) => setDrafts((value) => ({ ...value, [product._id]: { ...value[product._id], reason: e.target.value } }))} placeholder="Reason required" className="w-48 border border-[#e3ddcf] px-2 py-2 text-xs" aria-label={`Reason for stock change to ${product.name}`} />
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={(event) => updateStock(event, product)} disabled={busy === product._id} className="border border-[#d6c797] px-3 py-2 text-[0.6rem] uppercase tracking-wider text-[#725d2f] hover:bg-[#f5f0e2] disabled:opacity-50">
                      {busy === product._id ? 'Saving…' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Link href="/admin/inventory/history" className="mt-5 inline-flex text-xs uppercase tracking-wider text-[#8d7443] hover:underline">View stock history →</Link>
    </WorkspaceFrame>
  );
}

function SalesPage() {
  const sales = useAdminData('/api/admin/sales');
  const inventory = useAdminData('/api/admin/inventory');
  const enquiries = useAdminData('/api/enquiries');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ productId: '', enquiryId: '', customerName: '', customerEmail: '', quantity: 1, unitPrice: '', unitCost: '', paymentStatus: 'paid', soldAt: today() });
  const products = inventory.data?.products || [];
  const selectedProduct = products.find((item) => item._id === form.productId);

  function chooseProduct(productId) {
    const product = products.find((item) => item._id === productId);
    setForm((value) => ({ ...value, productId, unitPrice: product?.price ?? '', unitCost: product?.cost ?? '' }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api('/api/admin/sales', { method: 'POST', body: { ...form, soldAt: toIsoStart(form.soldAt), quantity: Number(form.quantity), unitPrice: Number(form.unitPrice), unitCost: Number(form.unitCost) } });
      setForm({ productId: '', enquiryId: '', customerName: '', customerEmail: '', quantity: 1, unitPrice: '', unitCost: '', paymentStatus: 'paid', soldAt: today() });
      await Promise.all([sales.load(), inventory.load()]);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return (
    <WorkspaceFrame title="Recorded Sales" description="Record completed transactions only. A recorded sale reduces inventory and can be linked to an enquiry.">
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <form onSubmit={submit} className="mb-6 grid gap-4 rounded-sm border border-[#e9e3d8] bg-white p-5 md:grid-cols-2 xl:grid-cols-4">
        <div><label className="label" htmlFor="sale-product">Product</label><select required id="sale-product" value={form.productId} onChange={(e) => chooseProduct(e.target.value)} className="input"><option value="">Select product</option>{products.filter((item) => (item.stock || 0) > 0).map((item) => <option value={item._id} key={item._id}>{item.name} · {item.stock} in stock</option>)}</select></div>
        <div><label className="label" htmlFor="sale-quantity">Quantity</label><input id="sale-quantity" type="number" required min="1" max={selectedProduct?.stock || 100000} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="sale-price">Unit selling price</label><input id="sale-price" type="number" min="0" step="any" required value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="sale-cost">Unit product cost</label><input id="sale-cost" type="number" min="0" step="any" required value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="sale-customer">Customer name</label><input id="sale-customer" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="sale-email">Customer email</label><input id="sale-email" type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="sale-enquiry">Related enquiry</label><select id="sale-enquiry" value={form.enquiryId} onChange={(e) => setForm({ ...form, enquiryId: e.target.value })} className="input"><option value="">None</option>{(enquiries.data?.enquiries || []).map((item) => <option key={item._id} value={item._id}>{item.name} · {item.productName || item.status}</option>)}</select></div>
        <div className="grid grid-cols-2 gap-3"><div><label className="label" htmlFor="sale-date">Sale date</label><input id="sale-date" type="date" required value={form.soldAt} onChange={(e) => setForm({ ...form, soldAt: e.target.value })} className="input" /></div><div><label className="label" htmlFor="sale-payment">Payment</label><select id="sale-payment" value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })} className="input"><option value="paid">Paid</option><option value="pending">Pending</option></select></div></div>
        <button type="submit" disabled={saving} className="btn-primary md:col-span-2 xl:col-span-4">{saving ? 'Recording…' : 'Record sale'}</button>
      </form>
      <LoadingOrError loading={sales.loading} error={sales.error} empty={!sales.data?.sales?.length}>
        <div className="overflow-x-auto rounded-sm border border-[#e9e3d8] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#e9e3d8] bg-[#faf9f6] text-[0.62rem] uppercase tracking-wider text-[#777164]"><tr>{['Date', 'Product', 'Customer', 'Qty', 'Amount', 'Payment'].map((x) => <th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#eee9df]">{(sales.data?.sales || []).map((item) => <tr key={item._id}><td className="px-4 py-3 text-xs">{formatDate(item.soldAt)}</td><td className="px-4 py-3">{item.product?.name || 'Deleted product'}</td><td className="px-4 py-3 text-xs">{item.customerName || item.customerEmail || '—'}</td><td className="px-4 py-3">{item.quantity}</td><td className="px-4 py-3">{formatPrice(item.unitPrice * item.quantity, '₹')}</td><td className="px-4 py-3 text-xs uppercase">{item.paymentStatus}</td></tr>)}</tbody>
          </table>
        </div>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function ExpensesPage() {
  const expenses = useAdminData('/api/admin/expenses');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ category: '', amount: '', description: '', spentAt: today() });
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api('/api/admin/expenses', { method: 'POST', body: { ...form, amount: Number(form.amount), spentAt: toIsoStart(form.spentAt) } });
      setForm({ category: '', amount: '', description: '', spentAt: today() });
      await expenses.load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return (
    <WorkspaceFrame title="Business Expenses" description="Record actual business costs. Financial summaries include saved records only.">
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <form onSubmit={submit} className="mb-6 grid gap-4 rounded-sm border border-[#e9e3d8] bg-white p-5 sm:grid-cols-2 xl:grid-cols-4">
        <div><label htmlFor="expense-category" className="label">Category</label><input id="expense-category" required maxLength={80} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input" placeholder="Shipping, utilities…" /></div>
        <div><label htmlFor="expense-amount" className="label">Amount</label><input id="expense-amount" required type="number" min="0.01" step="any" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="input" /></div>
        <div><label htmlFor="expense-date" className="label">Date</label><input id="expense-date" required type="date" value={form.spentAt} onChange={(e) => setForm({ ...form, spentAt: e.target.value })} className="input" /></div>
        <div><label htmlFor="expense-description" className="label">Description</label><input id="expense-description" required maxLength={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" /></div>
        <button type="submit" disabled={saving} className="btn-primary sm:col-span-2 xl:col-span-4">{saving ? 'Saving…' : 'Record expense'}</button>
      </form>
      <LoadingOrError loading={expenses.loading} error={expenses.error} empty={!expenses.data?.expenses?.length}>
        <ul className="divide-y divide-[#eee9df] rounded-sm border border-[#e9e3d8] bg-white">
          {(expenses.data?.expenses || []).map((item) => <li key={item._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"><div><p className="text-sm font-medium">{item.category}</p><p className="mt-1 text-xs text-[#777164]">{item.description}</p></div><div className="text-right"><p className="text-sm">{formatPrice(item.amount, '₹')}</p><time className="text-[0.62rem] text-[#999183]">{formatDate(item.spentAt)}</time></div></li>)}
        </ul>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function ProfitPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const report = useAdminData(`/api/admin/reports/profit?year=${year}`);
  const months = report.data?.months || [];
  const totals = report.data?.totals || {};
  const label = (month) => new Date(year, month - 1, 1).toLocaleDateString('en', { month: 'long' });
  return (
    <WorkspaceFrame title="Profit Reports" description="Revenue, product cost and operating expenses from actual records.">
      <div className="mb-5 flex items-center justify-between gap-4"><p className="text-sm text-[#777164]">{report.data?.note || 'Paid sales and saved expenses only.'}</p><select aria-label="Report year" value={year} onChange={(e) => setYear(Number(e.target.value))} className="input max-w-36">{Array.from({ length: 7 }, (_, index) => new Date().getFullYear() - index).map((item) => <option key={item}>{item}</option>)}</select></div>
      <StatCards items={[
        ['Revenue', formatPrice(totals.revenue, '₹')],
        ['Product costs', formatPrice(totals.productCost, '₹')],
        ['Gross profit', formatPrice(totals.grossProfit, '₹')],
        ['Net profit', formatPrice(totals.netProfit, '₹')],
      ]} />
      <LoadingOrError loading={report.loading} error={report.error}>
        <div className="overflow-x-auto rounded-sm border border-[#e9e3d8] bg-white">
          <table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-[#e9e3d8] bg-[#faf9f6] text-[0.62rem] uppercase tracking-wider text-[#777164]"><tr>{['Month', 'Paid sales', 'Product costs', 'Gross profit', 'Expenses', 'Net profit'].map((x) => <th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#eee9df]">{months.map((item) => <tr key={item.month}><td className="px-4 py-3">{label(item.month)}</td><td className="px-4 py-3">{formatPrice(item.revenue, '₹')}</td><td className="px-4 py-3">{formatPrice(item.productCost, '₹')}</td><td className="px-4 py-3">{formatPrice(item.grossProfit, '₹')}</td><td className="px-4 py-3">{formatPrice(item.expenses, '₹')}</td><td className="px-4 py-3 font-medium">{formatPrice(item.netProfit, '₹')}</td></tr>)}</tbody></table>
        </div>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function AnalyticsPage({ view }) {
  const [from, setFrom] = useState(`${new Date().getFullYear()}-01-01`);
  const [to, setTo] = useState(today());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isEnquiries = view === 'enquiries';
  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await api(`/api/admin/analytics?view=${isEnquiries ? 'enquiries' : 'products'}&from=${from}&to=${to}`)); setError(''); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [from, to, isEnquiries]);
  useEffect(() => { load(); }, [load]);
  const rows = isEnquiries ? data?.monthly || [] : data?.products || [];

  function exportCsv() {
    const headers = isEnquiries ? ['year', 'month', 'enquiries'] : ['product', 'views', 'enquiries', 'units sold', 'category'];
    const lines = rows.map((row) => isEnquiries
      ? [row._id.year, row._id.month, row.count]
      : [row.name, row.views || 0, row.enquiries || 0, row.sold || 0, row.category?.name || '']);
    const csv = [headers, ...lines].map((line) => line.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = `time-ok-${view}-report.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <WorkspaceFrame title={isEnquiries ? 'Enquiry Reports' : 'Product Performance'} description={isEnquiries ? 'Status volumes and conversions only when recorded sales link to an enquiry.' : 'Views, enquiries and sold units from live product/enquiry/sale records.'} actions={<button type="button" onClick={exportCsv} disabled={!data} className="btn-outline btn-sm gap-2"><Download size={14} /> Export CSV</button>}>
      <div className="mb-5 flex flex-wrap items-end gap-3 rounded-sm border border-[#e9e3d8] bg-white p-4">
        <div><label htmlFor="analytics-from" className="label">From</label><input id="analytics-from" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="input" /></div>
        <div><label htmlFor="analytics-to" className="label">To</label><input id="analytics-to" type="date" value={to} min={from} max={today()} onChange={(e) => setTo(e.target.value)} className="input" /></div>
      </div>
      {isEnquiries && data && <StatCards items={[
        ['Total enquiries', data.total],
        ['Pending', (data.counts.new || 0) + (data.counts.contacted || 0)],
        ['Completed', data.counts.completed || 0],
        ['Recorded conversion', `${data.conversionRate}%`],
      ]} />}
      {error && <Notice>{error}</Notice>}
      <LoadingOrError loading={loading} error={error} empty={!loading && !error && rows.length === 0}>
        {isEnquiries ? (
          <div className="rounded-sm border border-[#e9e3d8] bg-white p-5"><h2 className="font-serif text-xl">Monthly enquiry volumes</h2><ul className="mt-4 divide-y divide-[#eee9df]">{rows.map((row) => <li key={`${row._id.year}-${row._id.month}`} className="flex justify-between py-3 text-sm"><span>{new Date(row._id.year, row._id.month - 1, 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</span><strong>{row.count}</strong></li>)}</ul><p className="mt-4 text-xs text-[#777164]">{data?.linkedSales || 0} recorded sale(s) linked to enquiries in this range. Enquiries themselves are not counted as sales.</p></div>
        ) : (
          <div className="overflow-x-auto rounded-sm border border-[#e9e3d8] bg-white"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b border-[#e9e3d8] bg-[#faf9f6] text-[0.62rem] uppercase tracking-wider text-[#777164]"><tr>{['Product', 'Category', 'Views', 'Enquiries', 'Units sold'].map((x) => <th key={x} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#eee9df]">{rows.map((row) => <tr key={row._id}><td className="px-4 py-3"><Link href={`/products/${row.slug}`} target="_blank" className="hover:text-[#92763f]">{row.name}</Link></td><td className="px-4 py-3 text-xs">{row.category?.name || '—'}</td><td className="px-4 py-3">{row.views || 0}</td><td className="px-4 py-3">{row.enquiries || 0}</td><td className="px-4 py-3">{row.sold || 0}</td></tr>)}</tbody></table></div>
        )}
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function WebsiteContentPage({ page }) {
  const { data, loading, error, setError, load } = useAdminData('/api/admin/website');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (data?.settings) setForm({
      heroHeading: data.settings.heroHeading || '',
      heroDescription: data.settings.heroDescription || '',
      tagline: data.settings.tagline || '',
      aboutText: data.settings.aboutText || '',
      footerText: data.settings.footerText || '',
      promotionalText: data.settings.promotionalText || '',
      homepageSections: data.settings.homepageSections || ['categories', 'featured', 'bestsellers', 'trending', 'newArrivals', 'mostViewed', 'reviews', 'experience', 'whyChooseUs', 'contact', 'banners', 'faqs'],
    });
  }, [data]);
  if (page === 'banners') return <BannersPage />;
  if (page === 'faqs') return <FaqsPage />;

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try { await api('/api/admin/website', { method: 'PATCH', body: form }); await load(); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return (
    <WorkspaceFrame title={page === 'homepage' ? 'Homepage Management' : 'Website Content'} description="Edit content stored in MongoDB. Existing images and business contact fields remain managed in Settings.">
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <LoadingOrError loading={loading}>
        {form && <form onSubmit={save} className="max-w-3xl space-y-5 rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-7">
          {(page === 'homepage' ? [
            ['heroHeading', 'Hero heading', 'text'],
            ['heroDescription', 'Hero description', 'textarea'],
            ['promotionalText', 'Promotional message', 'textarea'],
          ] : [
            ['aboutText', 'About Us content', 'textarea'],
            ['tagline', 'Footer tagline', 'text'],
            ['footerText', 'Footer text', 'textarea'],
          ]).map(([key, label, type]) => <div key={key}><label className="label" htmlFor={`site-${key}`}>{label}</label>{type === 'textarea' ? <textarea id={`site-${key}`} rows={5} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input resize-y" /> : <input id={`site-${key}`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input" />}</div>)}
          {page === 'homepage' && <fieldset><legend className="label">Homepage sections</legend><div className="grid gap-3 sm:grid-cols-2">{[
            ['categories', 'Shop by category'], ['featured', 'Featured products'], ['bestsellers', 'Best sellers'], ['trending', 'Trending products'], ['newArrivals', 'Recently added'], ['mostViewed', 'Most viewed'], ['reviews', 'Customer reviews'], ['experience', 'The Time OK Experience'], ['whyChooseUs', 'Why Choose Time OK'], ['contact', 'Customer enquiry section'], ['banners', 'Active banners'], ['faqs', 'FAQs'],
          ].map(([value, label]) => <label key={value} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.homepageSections.includes(value)} onChange={(event) => setForm({ ...form, homepageSections: event.target.checked ? [...form.homepageSections, value] : form.homepageSections.filter((item) => item !== value) })} />{label}</label>)}</div></fieldset>}
          <button type="submit" disabled={saving} className="btn-primary gap-2"><Save size={15} />{saving ? 'Saving…' : 'Save content'}</button>
        </form>}
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function FaqsPage() {
  const { data, loading, error, setError, load } = useAdminData('/api/admin/website');
  const [form, setForm] = useState({ question: '', answer: '', order: 0, active: true });
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  async function add(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      await api(editingId ? `/api/admin/faqs/${editingId}` : '/api/admin/faqs', { method: editingId ? 'PATCH' : 'POST', body: form });
      setForm({ question: '', answer: '', order: 0, active: true }); setEditingId(''); await load();
    }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  function edit(item) {
    setEditingId(item._id);
    setForm({ question: item.question, answer: item.answer, order: item.order || 0, active: item.active });
    document.getElementById('faq-question')?.focus();
  }
  async function remove(item) {
    if (!window.confirm(`Delete FAQ “${item.question}”?`)) return;
    try { await api(`/api/admin/faqs/${item._id}`, { method: 'DELETE' }); await load(); }
    catch (err) { setError(err.message); }
  }
  return (
    <WorkspaceFrame title="FAQs" description="Manage the answers shown to customers.">
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <form onSubmit={add} className="mb-6 grid gap-4 rounded-sm border border-[#e9e3d8] bg-white p-5">
        <div><label className="label" htmlFor="faq-question">Question</label><input required id="faq-question" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="faq-answer">Answer</label><textarea required id="faq-answer" rows={3} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="input resize-y" /></div>
        <div className="flex flex-wrap items-end gap-5"><div><label className="label" htmlFor="faq-order">Display order</label><input id="faq-order" type="number" min="0" max="10000" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className="input w-32" /></div><label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Visible on website</label></div>
        <div className="flex gap-2"><button disabled={saving} className="btn-primary w-fit gap-2"><Plus size={15} />{saving ? 'Saving…' : editingId ? 'Save FAQ' : 'Add FAQ'}</button>{editingId && <button type="button" onClick={() => { setEditingId(''); setForm({ question: '', answer: '', order: 0, active: true }); }} className="btn-outline btn-sm">Cancel</button>}</div>
      </form>
      <LoadingOrError loading={loading} error={error} empty={!data?.faqs?.length}>
        <ul className="space-y-3">{(data?.faqs || []).map((item) => <li key={item._id} className="flex items-start justify-between gap-4 rounded-sm border border-[#e9e3d8] bg-white p-4"><div><p className="font-medium">{item.question}</p><p className="mt-2 text-sm leading-6 text-[#777164]">{item.answer}</p><p className="mt-2 text-xs text-[#888174]">{item.active ? 'Visible on site' : 'Hidden'} · order {item.order}</p></div><div className="flex gap-2"><button type="button" onClick={() => edit(item)} className="btn-outline btn-sm">Edit</button><button type="button" onClick={() => remove(item)} aria-label={`Delete ${item.question}`} className="p-2 text-[#777164] hover:text-red-700"><Trash2 size={16} /></button></div></li>)}</ul>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function BannersPage() {
  const { data, loading, error, setError, load } = useAdminData('/api/admin/website');
  const [form, setForm] = useState({ title: '', description: '', href: '', image: null, active: true, order: 0, placement: 'homepage' });
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  async function add(event) {
    event.preventDefault();
    if (!form.image) { setError('Upload a banner image before saving.'); return; }
    setSaving(true); setError('');
    try {
      await api(editingId ? `/api/admin/banners/${editingId}` : '/api/admin/banners', { method: editingId ? 'PATCH' : 'POST', body: form });
      setForm({ title: '', description: '', href: '', image: null, active: true, order: 0, placement: 'homepage' }); setEditingId(''); await load();
    }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  async function toggle(item) {
    try { await api(`/api/admin/banners/${item._id}`, { method: 'PATCH', body: { active: !item.active } }); await load(); }
    catch (err) { setError(err.message); }
  }
  function edit(item) {
    setEditingId(item._id);
    setForm({ title: item.title, description: item.description || '', href: item.href || '', image: item.image, active: item.active, order: item.order || 0, placement: item.placement || 'homepage' });
    document.getElementById('banner-title')?.focus();
  }
  async function remove(item) {
    if (!window.confirm(`Delete banner “${item.title}”?`)) return;
    try { await api(`/api/admin/banners/${item._id}`, { method: 'DELETE' }); await load(); }
    catch (err) { setError(err.message); }
  }
  return (
    <WorkspaceFrame title="Banners" description="Upload and manage real campaign images. Active homepage banners appear on the public homepage.">
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <form onSubmit={add} className="mb-6 grid gap-4 rounded-sm border border-[#e9e3d8] bg-white p-5 lg:grid-cols-2">
        <div><label className="label" htmlFor="banner-title">Banner title</label><input required id="banner-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="banner-href">Link (optional)</label><input id="banner-href" placeholder="/collection" value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="banner-description">Description</label><textarea id="banner-description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input resize-y" /></div>
        <div><label className="label" htmlFor="banner-placement">Placement</label><select id="banner-placement" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className="input"><option value="homepage">Homepage</option><option value="collection">Collection</option></select></div>
        <div className="flex flex-wrap items-end gap-5"><div><label className="label" htmlFor="banner-order">Display order</label><input id="banner-order" type="number" min="0" max="10000" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className="input w-32" /></div><label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Active</label></div>
        <div className="lg:col-span-2"><p className="label">Banner image</p><ImageUploader single images={form.image ? [form.image] : []} onChange={(images) => setForm({ ...form, image: images[0] || null })} hint="Use an image you own. Uploads use the existing Cloudinary integration." /></div>
        <div className="flex gap-2 lg:col-span-2"><button disabled={saving} className="btn-primary w-fit gap-2"><Plus size={15} />{saving ? 'Saving…' : editingId ? 'Save banner' : 'Add banner'}</button>{editingId && <button type="button" onClick={() => { setEditingId(''); setForm({ title: '', description: '', href: '', image: null, active: true, order: 0, placement: 'homepage' }); }} className="btn-outline btn-sm">Cancel</button>}</div>
      </form>
      <LoadingOrError loading={loading} error={error} empty={!data?.banners?.length}>
        <ul className="grid gap-4 md:grid-cols-2">{(data?.banners || []).map((item) => <li key={item._id} className="rounded-sm border border-[#e9e3d8] bg-white p-4">        <div className="relative aspect-[2/1] overflow-hidden bg-[#eee9df]"><Image src={item.image?.url} alt={item.title} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /></div><h2 className="mt-3 font-serif text-xl">{item.title}</h2><p className="mt-1 text-xs text-[#777164]">{item.placement} · order {item.order}</p><div className="mt-4 flex gap-2"><button type="button" onClick={() => edit(item)} className="btn-outline btn-sm">Edit</button><button type="button" onClick={() => toggle(item)} className="btn-outline btn-sm">{item.active ? 'Disable' : 'Enable'}</button><button type="button" onClick={() => remove(item)} className="btn-outline btn-sm text-red-700">Delete</button></div></li>)}</ul>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function UsersPage() {
  const { data, loading, error, setError, load } = useAdminData('/api/admin/users');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'staff' });
  const [saving, setSaving] = useState(false);
  async function add(event) {
    event.preventDefault(); setSaving(true); setError('');
    try { await api('/api/admin/users', { method: 'POST', body: form }); setForm({ name: '', email: '', password: '', role: 'staff' }); await load(); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  async function update(user, values) {
    try { await api(`/api/admin/users/${user._id}`, { method: 'PATCH', body: values }); await load(); }
    catch (err) { setError(err.message); }
  }
  return (
    <WorkspaceFrame title="Admin Users" description="Manage staff access. New accounts require a unique email and a strong initial password.">
      {error && <div className="mb-4"><Notice>{error}</Notice></div>}
      <form onSubmit={add} className="mb-6 grid gap-3 rounded-sm border border-[#e9e3d8] bg-white p-5 sm:grid-cols-2 xl:grid-cols-4">
        <div><label className="label" htmlFor="admin-name">Name</label><input required id="admin-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="admin-email">Email</label><input required type="email" id="admin-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="admin-password">Initial password (12+ characters)</label><input required minLength={12} type="password" id="admin-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="admin-role">Role</label><select id="admin-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input"><option value="staff">Staff</option><option value="manager">Manager</option><option value="owner">Owner</option></select></div>
        <button disabled={saving} className="btn-primary w-fit gap-2 sm:col-span-2 xl:col-span-4"><Plus size={15} />{saving ? 'Adding…' : 'Add admin user'}</button>
      </form>
      <LoadingOrError loading={loading} error={error} empty={!data?.users?.length}>
        <ul className="divide-y divide-[#eee9df] rounded-sm border border-[#e9e3d8] bg-white">{(data?.users || []).map((user) => <li key={user._id} className="flex flex-wrap items-center justify-between gap-4 p-4"><div><p className="font-medium">{user.name}</p><p className="mt-1 text-xs text-[#777164]">{user.email} · {user.isActive === false ? 'Deactivated' : 'Active'}</p></div><div className="flex gap-2"><select aria-label={`Role for ${user.name}`} value={user.role || 'owner'} onChange={(e) => update(user, { role: e.target.value })} className="border border-[#e3ddcf] px-3 py-2 text-xs"><option value="owner">Owner</option><option value="manager">Manager</option><option value="staff">Staff</option></select><button type="button" onClick={() => update(user, { isActive: user.isActive === false })} className="btn-outline btn-sm">{user.isActive === false ? 'Activate' : 'Deactivate'}</button></div></li>)}</ul>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function CustomerDetailsPage({ email }) {
  const { data, loading, error } = useAdminData(`/api/customers?email=${encodeURIComponent(email)}`);
  const customer = data?.customer;
  return (
    <WorkspaceFrame title={customer?.name || 'Customer Details'} description={email}>
      <LoadingOrError loading={loading} error={error} empty={!loading && !customer}>
        {customer && <>
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-sm border border-[#e9e3d8] bg-white p-4"><p className="label">Email</p><a href={`mailto:${customer.email}`} className="text-sm hover:text-[#92763f]">{customer.email}</a></div>
          <div className="rounded-sm border border-[#e9e3d8] bg-white p-4"><p className="label">Phone</p><p className="text-sm">{customer.phone || 'Not provided'}</p></div>
          <div className="rounded-sm border border-[#e9e3d8] bg-white p-4"><p className="label">Total enquiries</p><p className="text-sm">{customer.enquiries.length}</p></div>
        </div>
        <h2 className="mb-3 font-serif text-2xl">Enquiry history</h2>
        <ul className="space-y-3">{customer.enquiries.map((item) => <li key={item._id} className="rounded-sm border border-[#e9e3d8] bg-white p-4"><div className="flex flex-wrap justify-between gap-2"><p className="font-medium">{item.productName || 'General enquiry'}</p><time className="text-xs text-[#888174]">{formatDate(item.createdAt)}</time></div><p className="mt-2 whitespace-pre-line text-sm text-[#625d52]">{item.message}</p><p className="mt-3 text-[0.62rem] uppercase tracking-wider text-[#92763f]">{item.status}</p></li>)}</ul>
        </>}
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

function NotificationsPage() {
  const enquiries = useAdminData('/api/enquiries');
  const stock = useAdminData('/api/admin/inventory?view=low');
  const newCount = enquiries.data?.counts?.new || 0;
  const lowCount = stock.data?.totals?.lowStock || stock.data?.products?.length || 0;
  return (
    <WorkspaceFrame title="Notifications" description="Operational alerts are based on current enquiry and inventory records.">
      <StatCards items={[['New enquiries', newCount], ['Low-stock products', lowCount]]} />
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/admin/enquiries?status=new" className="rounded-sm border border-[#e9e3d8] bg-white p-5"><h2 className="font-serif text-xl">New customer enquiries</h2><p className="mt-2 text-sm text-[#777164]">{newCount ? `${newCount} need review.` : 'No new enquiries.'}</p></Link>
        <Link href="/admin/inventory/low-stock" className="rounded-sm border border-[#e9e3d8] bg-white p-5"><h2 className="font-serif text-xl">Low-stock alert</h2><p className="mt-2 text-sm text-[#777164]">{lowCount ? `${lowCount} products below configured thresholds.` : 'No low-stock products.'}</p></Link>
      </div>
    </WorkspaceFrame>
  );
}

function SecurityPage() {
  const activity = useAdminData('/api/admin/activity');
  return (
    <WorkspaceFrame title="Security & Activity" description="Admin access is protected by the existing browser-session cookie. No persistent login option is used." actions={<Link href="/admin/settings" className="btn-outline btn-sm">Change password</Link>}>
      <p className="mb-5 rounded-sm border border-[#e9e3d8] bg-white p-4 text-sm text-[#777164]">Admin users are checked against active database accounts for protected API requests. Changing a password remains available from Admin Profile.</p>
      <h2 className="mb-3 font-serif text-2xl">Recent admin activity</h2>
      <LoadingOrError loading={activity.loading} error={activity.error} empty={!activity.data?.activity?.length}>
        <ul className="divide-y divide-[#eee9df] rounded-sm border border-[#e9e3d8] bg-white">{(activity.data?.activity || []).map((item) => <li key={item._id} className="flex flex-wrap justify-between gap-3 p-4"><div><p className="text-sm">{item.action}{item.details ? ` · ${item.details}` : ''}</p><p className="mt-1 text-xs text-[#888174]">{item.admin?.name || 'Admin'} · {item.targetType || 'Record'}</p></div><time className="text-xs text-[#888174]">{formatDate(item.createdAt)}</time></li>)}</ul>
      </LoadingOrError>
    </WorkspaceFrame>
  );
}

export default function AdminWorkspace({ section }) {
  if (section[0] === 'inventory') return <InventoryPage mode={section[1] === 'history' ? 'history' : section[1] === 'low-stock' ? 'low-stock' : 'overview'} />;
  if (section[0] === 'business' && section[1] === 'sales') return <SalesPage />;
  if (section[0] === 'business' && section[1] === 'expenses') return <ExpensesPage />;
  if (section[0] === 'business' && section[1] === 'profits') return <ProfitPage />;
  if (section[0] === 'analytics' && section[1] === 'products') return <AnalyticsPage view="products" />;
  if (section[0] === 'analytics' && section[1] === 'enquiries') return <AnalyticsPage view="enquiries" />;
  if (section[0] === 'website') return <WebsiteContentPage page={section[1] || 'homepage'} />;
  if (section[0] === 'settings' && section[1] === 'users') return <UsersPage />;
  if (section[0] === 'settings' && section[1] === 'notifications') return <NotificationsPage />;
  if (section[0] === 'settings' && section[1] === 'security') return <SecurityPage />;
  if (section[0] === 'customers' && section[1]) return <CustomerDetailsPage email={section.slice(1).join('/')} />;
  return <WorkspaceFrame title="Admin workspace" description="This TIME OK Admin workspace is ready for management."><p className="rounded-sm border border-[#e9e3d8] bg-white p-6 text-sm text-[#777164]">Select a section from the sidebar.</p></WorkspaceFrame>;
}
