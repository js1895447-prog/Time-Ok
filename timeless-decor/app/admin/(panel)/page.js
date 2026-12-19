import Link from 'next/link';
import { AlertTriangle, ArrowUpRight, FolderTree, Mail, Package, Plus, Star, Users } from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Enquiry from '@/models/Enquiry';
import { plain } from '@/lib/data';
import { formatDate } from '@/lib/format';
import Sale from '@/models/Sale';
import AdminActivity from '@/models/AdminActivity';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  await connectDB();
  const lowStockFilter = {
    $and: [
      { $or: [{ status: 'active' }, { status: { $exists: false } }] },
      { available: { $ne: false } },
      { $expr: { $and: [
        { $gt: [{ $ifNull: ['$stock', 0] }, 0] },
        { $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 5] }] },
      ] } },
    ],
  };
  const [products, activeProducts, categories, totalCustomers, enquiryCounts, recent, mostViewed, lowStockProducts, lowStockCount, salesCount, salesByMonth, recentProducts, recentActivity] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ $or: [{ status: 'active' }, { status: { $exists: false } }] }),
    Category.countDocuments(),
    Enquiry.aggregate([{ $group: { _id: '$email' } }, { $count: 'total' }]),
    Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    Product.find().sort({ views: -1 }).limit(5).select('name views price').populate('category', 'name').lean(),
    Product.find(lowStockFilter).sort({ stock: 1 }).limit(6).select('name stock lowStockThreshold').lean(),
    Product.countDocuments(lowStockFilter),
    Sale.countDocuments(),
    Sale.aggregate([
      { $match: { paymentStatus: 'paid', soldAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1) } } },
      { $group: { _id: { year: { $year: '$soldAt' }, month: { $month: '$soldAt' } }, revenue: { $sum: { $multiply: ['$unitPrice', '$quantity'] } } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Product.find().sort({ createdAt: -1 }).limit(5).select('name slug price createdAt images').lean(),
    AdminActivity.find().sort({ createdAt: -1 }).limit(8).populate('admin', 'name').lean(),
  ]);

  const counts = Object.fromEntries(enquiryCounts.map(({ _id, count }) => [_id, count]));
  const pendingEnquiries = (counts.new || 0) + (counts.read || 0) + (counts.contacted || 0);
  const customers = totalCustomers[0]?.total || 0;
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const record = salesByMonth.find((entry) => entry._id.year === date.getFullYear() && entry._id.month === date.getMonth() + 1);
    return {
      label: date.toLocaleDateString('en', { month: 'short' }),
      revenue: record?.revenue || 0,
    };
  });
  const maxRevenue = Math.max(1, ...months.map((month) => month.revenue));

  const stats = [
    { label: 'Total Products', value: products, Icon: Package, href: '/admin/products', tone: 'gold' },
    { label: 'Active Products', value: activeProducts, Icon: Star, href: '/admin/products', tone: 'green' },
    { label: 'Categories', value: categories, Icon: FolderTree, href: '/admin/categories', tone: 'blue' },
    { label: 'Total Customers', value: customers, Icon: Users, href: '/admin/customers', tone: 'purple' },
    { label: 'Total Enquiries', value: Object.values(counts).reduce((a, b) => a + b, 0), Icon: Mail, href: '/admin/enquiries', tone: 'orange' },
    { label: 'Pending Enquiries', value: pendingEnquiries, Icon: Mail, href: '/admin/enquiries?status=new', tone: 'red' },
    { label: 'Low Stock Products', value: lowStockCount, Icon: AlertTriangle, href: '/admin/inventory/low-stock', tone: 'orange' },
    { label: 'Recorded Sales', value: salesCount, Icon: ArrowUpRight, href: '/admin/business/sales', tone: 'green' },
  ];

  const enquiries = plain(recent);
  const viewedProducts = plain(mostViewed);
  const lowStock = plain(lowStockProducts);
  const addedProducts = plain(recentProducts);
  const activities = plain(recentActivity);

  return (
    <>
      <PageHeader title="Business Overview" description="A clear view of your products, customer activity and recorded business performance.">
        <Link href="/admin/products/new" className="btn-primary btn-sm gap-2">
          <Plus size={15} /> Add product
        </Link>
        <Link href="/admin/business/sales" className="btn-outline btn-sm gap-2">
          <Plus size={15} /> Record a sale
        </Link>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(({ label, value, Icon, href, tone }) => (
          <li key={label}>
            <Link href={href} className="group block rounded-sm border border-[#e9e3d8] bg-white p-4 shadow-[0_8px_24px_-24px_rgba(47,43,35,0.35)] transition-all hover:-translate-y-0.5 hover:border-[#c5ad7a] sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-[0.62rem] uppercase tracking-[0.12em] text-[#777164]">{label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone === 'gold' ? 'bg-[#f3eedf] text-[#a88d50]' : tone === 'green' ? 'bg-[#e9f1e9] text-[#577b60]' : tone === 'blue' ? 'bg-[#eaf0f3] text-[#5b7480]' : tone === 'purple' ? 'bg-[#efebf3] text-[#786788]' : tone === 'red' ? 'bg-[#f8eaea] text-[#a55e55]' : 'bg-[#f4eee5] text-[#9b7651]'}`}>
                  <Icon size={17} strokeWidth={1.6} />
                </span>
              </div>
              <p className="mt-4 font-serif text-3xl text-[#302d27] sm:text-4xl">{value.toLocaleString('en-IN')}</p>
              <p className="mt-1 text-[0.62rem] text-[#999183] transition-colors group-hover:text-[#8d7443]">View details <span aria-hidden="true">→</span></p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-[#9a8b6a]">Recorded revenue</p>
              <h2 className="mt-1 font-serif text-2xl">Monthly overview</h2>
            </div>
            <Link href="/admin/business/profits" className="text-[0.62rem] uppercase tracking-wider text-[#8d7443] hover:underline">View reports</Link>
          </div>
          <div className="mt-7 flex h-48 items-end gap-3 border-b border-[#eae5dc] pb-2 sm:gap-5" aria-label="Monthly paid sales revenue">
            {months.map((month) => (
              <div key={month.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[0.57rem] text-[#888174]">{month.revenue ? month.revenue.toLocaleString('en-IN') : '—'}</span>
                <div
                  title={`${month.label}: ${month.revenue.toLocaleString('en-IN')} recorded revenue`}
                  className="w-full max-w-12 bg-gradient-to-t from-[#a88d50] to-[#d6c28c] transition-[height] duration-500"
                  style={{ height: `${month.revenue ? Math.max(8, month.revenue / maxRevenue * 100) : 3}%` }}
                />
                <span className="text-[0.6rem] text-[#777164]">{month.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[0.62rem] text-[#9a9387]">Only recorded sales marked paid are included. No sales have been estimated.</p>
        </section>

        <section className="rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-[#9a8b6a]">Customer activity</p>
              <h2 className="mt-1 font-serif text-2xl">Recent enquiries</h2>
            </div>
            <Link href="/admin/enquiries" className="text-[0.62rem] uppercase tracking-wider text-[#8d7443] hover:underline">View all</Link>
          </div>
          {enquiries.length === 0 ? (
            <p className="mt-6 rounded-sm bg-[#f8f6f1] px-4 py-8 text-center text-sm text-[#837d71]">No enquiries recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#eee9df]">
              {enquiries.map((e) => (
                <li key={e._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{e.name}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-[#837d71]">{e.productName || e.message}</p>
                  </div>
                  <time className="shrink-0 text-[0.6rem] text-[#999183]" dateTime={e.createdAt}>{formatDate(e.createdAt)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-[#9a8b6a]">Action needed</p>
              <h2 className="mt-1 font-serif text-2xl">Low-stock alerts</h2>
            </div>
            <Link href="/admin/inventory/low-stock" className="text-[0.62rem] uppercase tracking-wider text-[#8d7443] hover:underline">Manage inventory</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="mt-5 text-sm text-[#837d71]">No products currently meet their low-stock threshold.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#eee9df]">
              {lowStock.map((product) => (
                <li key={product._id} className="flex items-center justify-between gap-3 py-3">
                  <span className="truncate text-sm">{product.name}</span>
                  <span className="shrink-0 rounded-full bg-[#f8eee4] px-3 py-1 text-[0.62rem] text-[#9b6543]">{product.stock || 0} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[0.62rem] uppercase tracking-[0.16em] text-[#9a8b6a]">Catalogue</p>
              <h2 className="mt-1 font-serif text-2xl">Recently added</h2>
            </div>
            <Link href="/admin/products" className="text-[0.62rem] uppercase tracking-wider text-[#8d7443] hover:underline">All products</Link>
          </div>
          <ul className="mt-4 divide-y divide-[#eee9df]">
            {addedProducts.map((product) => (
              <li key={product._id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/admin/products/${product._id}`} className="min-w-0 truncate text-sm hover:text-[#987b43]">{product.name}</Link>
                <time className="shrink-0 text-[0.6rem] text-[#999183]" dateTime={product.createdAt}>{formatDate(product.createdAt)}</time>
              </li>
            ))}
            {addedProducts.length === 0 && <li className="py-4 text-sm text-[#837d71]">No products have been added.</li>}
          </ul>
        </section>
      </div>

      <section className="mt-5 rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div><p className="text-[0.62rem] uppercase tracking-[0.16em] text-[#9a8b6a]">Audit trail</p><h2 className="mt-1 font-serif text-2xl">Recent admin activity</h2></div>
          <Link href="/admin/settings/security" className="text-[0.62rem] uppercase tracking-wider text-[#8d7443] hover:underline">View activity log</Link>
        </div>
        {activities.length === 0 ? (
          <p className="mt-5 text-sm text-[#837d71]">No admin activity has been recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#eee9df]">
            {activities.map((item) => <li key={item._id} className="flex flex-wrap justify-between gap-3 py-3"><div><p className="text-sm">{item.action}{item.details ? ` · ${item.details}` : ''}</p><p className="mt-1 text-xs text-[#837d71]">{item.admin?.name || 'Admin'}</p></div><time className="text-xs text-[#999183]" dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></li>)}
          </ul>
        )}
      </section>

      {viewedProducts.length > 0 && (
        <section className="mt-5 rounded-sm border border-[#e9e3d8] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div><p className="text-[0.62rem] uppercase tracking-[0.16em] text-[#9a8b6a]">Real product views</p><h2 className="mt-1 font-serif text-2xl">Most viewed products</h2></div>
          </div>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
            {viewedProducts.map((product) => (
              <li key={product._id} className="flex items-center justify-between gap-3 bg-[#f8f6f1] px-3 py-3">
                <span className="truncate text-xs">{product.name}</span><span className="shrink-0 text-[0.62rem] text-[#8d7443]">{product.views || 0} views</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
