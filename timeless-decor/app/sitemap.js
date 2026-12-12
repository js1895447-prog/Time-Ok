import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';

export const dynamic = 'force-dynamic';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export default async function sitemap() {
  const now = new Date();
  const pages = ['', '/collection', '/about', '/contact'].map((p) => ({
    url: `${siteUrl}${p}`,
    lastModified: now,
    changeFrequency: p === '' ? 'weekly' : 'monthly',
    priority: p === '' ? 1 : 0.7,
  }));

  try {
    await connectDB();
    const [products, categories] = await Promise.all([
      Product.find().select('slug updatedAt').lean(),
      Category.find().select('slug').lean(),
    ]);
    return [
      ...pages,
      ...categories.map((c) => ({
        url: `${siteUrl}/collection?category=${c.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.6,
      })),
      ...products.map((p) => ({
        url: `${siteUrl}/products/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      })),
    ];
  } catch {
    return pages;
  }
}
