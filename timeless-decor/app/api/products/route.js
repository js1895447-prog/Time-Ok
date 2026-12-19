import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import StockMovement from '@/models/StockMovement';
import AdminActivity from '@/models/AdminActivity';
import { listProducts, plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';
import { productSchema } from '@/lib/validators';
import { uniqueSlug } from '@/lib/slug';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Public: list / search / filter / sort products
export async function GET(request) {
  try {
    const sp = request.nextUrl.searchParams;
    const includeInactive = sp.get('admin') === 'true';
    if (includeInactive) {
      const { error, admin } = await requireAdmin();
      if (error) return error;
    }
    if (sp.get('suggest') === 'true') {
      const q = (sp.get('q') || '').trim().slice(0, 80);
      if (!q) return json({ suggestions: [] });
      await connectDB();
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const [products, categories] = await Promise.all([
        Product.find({
          $and: [
            { $or: [{ status: 'active' }, { status: { $exists: false } }] },
            { $or: [{ name: rx }, { modelNumber: rx }] },
          ],
        })
          .select('name slug modelNumber price images')
          .sort({ views: -1, createdAt: -1 })
          .limit(6)
          .lean(),
        Category.find({ name: rx }).select('name slug').limit(3).lean(),
      ]);
      return json({
        suggestions: [
          ...categories.map((c) => ({ type: 'category', name: c.name, href: `/collection?category=${c.slug}` })),
          ...plain(products).map((p) => ({
            type: 'product',
            name: p.name,
            modelNumber: p.modelNumber || '',
            href: `/products/${p.slug}`,
            image: p.images?.[0]?.url || null,
          })),
        ],
      });
    }
    const result = await listProducts({
      q: sp.get('q') || '',
      category: sp.get('category') || '',
      group: sp.get('group') || '',
      sort: sp.get('sort') || 'newest',
      page: sp.get('page') || 1,
      limit: sp.get('limit') || 12,
      featured: sp.get('featured') === 'true',
      bestseller: sp.get('bestseller') === 'true',
      trending: sp.get('trending') === 'true',
      minPrice: sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
      maxPrice: sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
      ids: sp.get('ids') ? sp.get('ids').split(',').filter(Boolean) : undefined,
      includeInactive,
      status: sp.get('status') || undefined,
    });
    return json(result);
  } catch (err) {
    return handleError(err);
  }
}

// Admin: create product
export async function POST(request) {
  try {
    const { error, admin } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;

    const data = productSchema.parse(await readJson(request));
    await connectDB();

    if (!(await Category.exists({ _id: data.category }))) {
      return json({ error: 'Please choose a valid category.', fields: { category: 'Choose a category' } }, 400);
    }

    const slug = await uniqueSlug(Product, data.name);
    const product = await Product.create({ ...data, slug });
    if (product.stock > 0) {
      await StockMovement.create({
        product: product._id,
        change: product.stock,
        quantityBefore: 0,
        quantityAfter: product.stock,
        reason: 'Opening stock recorded when product was created',
        type: 'addition',
        recordedBy: admin.sub,
      });
    }
    await AdminActivity.create({
      admin: admin.sub,
      action: 'Created a product',
      targetType: 'Product',
      targetId: String(product._id),
      details: product.name,
    });
    revalidatePath('/', 'layout');
    return json({ product: plain(product) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
