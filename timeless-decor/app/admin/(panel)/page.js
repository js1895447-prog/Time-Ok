import Link from 'next/link';
import { Eye, FolderTree, Mail, Package, Plus, Star } from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Enquiry from '@/models/Enquiry';
import { plain } from '@/lib/data';
import { formatDate } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  await connectDB();
  const [products, featured, categories, newEnquiries, recent, viewTotal, mostViewed, lowStock] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ featured: true }),
    Category.countDocuments(),
    Enquiry.countDocuments({ status: 'new' }),
    Enquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    Product.aggregate([{ $group: { _id: null, views: { $sum: '$views' } } }]),
    Product.find().sort({ views: -1 }).limit(5).select('name views price').populate('category', 'name').lean(),
    Product.countDocuments({ available: true, stock: { $lte: 5 } }),
  ]);

  const stats = [
    { label: 'Products', value: products, Icon: Package, href: '/admin/products' },
    { label: 'Featured', value: featured, Icon: Star, href: '/admin/products' },
    { label: 'Categories', value: categories, Icon: FolderTree, href: '/admin/categories' },
    { label: 'New enquiries', value: newEnquiries, Icon: Mail, href: '/admin/enquiries' },
    { label: 'Product views', value: viewTotal[0]?.views || 0, Icon: Eye, href: '/admin/products' },
    { label: 'Low stock', value: lowStock, Icon: Package, href: '/admin/products' },
  ];

  const enquiries = plain(recent);
  const viewedProducts = plain(mostViewed);

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of your catalogue and customer enquiries.">
        <a href="/" target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm gap-2">
          <Eye size={15} /> View website
        </a>
        <Link href="/admin/products/new" className="btn-primary btn-sm gap-2">
          <Plus size={15} /> Add product
        </Link>
      </PageHeader>

      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, Icon, href }) => (
          <li key={label}>
            <Link href={href} className="card-admin block transition-colors hover:border-bronze">
              <Icon size={20} strokeWidth={1.4} className="text-bronze" />
              <p className="mt-4 font-serif text-4xl">{value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-charcoal-soft">{label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="card-admin mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">Recent enquiries</h2>
          <Link href="/admin/enquiries" className="text-xs uppercase tracking-[0.16em] text-bronze hover:text-bronze-dark">
            View all
          </Link>
        </div>
        {enquiries.length === 0 ? (
          <p className="mt-6 text-sm text-charcoal-soft">No enquiries yet. They will appear here when customers use the contact form.</p>
        ) : (
          <ul className="mt-4 divide-y divide-sand">
            {enquiries.map((e) => (
              <li key={e._id} className="flex items-start justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="font-medium">
                    {e.name}
                    {e.status === 'new' && (
                      <span className="ml-2 bg-bronze px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-white">New</span>
                    )}
                  </p>
                  <p className="mt-1 line-clamp-1 text-sm text-charcoal-soft">{e.message}</p>
                </div>
                <time className="shrink-0 text-xs text-charcoal-soft" dateTime={e.createdAt}>
                  {formatDate(e.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
      {viewedProducts.length > 0 && (
        <section className="card-admin mt-8">
          <h2 className="text-2xl">Most-viewed products</h2>
          <ul className="mt-4 divide-y divide-sand">
            {viewedProducts.map((product) => (
              <li key={product._id} className="flex items-center justify-between gap-4 py-3">
                <span className="text-sm">{product.name}</span>
                <span className="text-xs uppercase tracking-wider text-charcoal-soft">{product.views || 0} views</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
