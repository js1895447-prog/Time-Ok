import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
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
    const result = await listProducts({
      q: sp.get('q') || '',
      category: sp.get('category') || '',
      group: sp.get('group') || '',
      sort: sp.get('sort') || 'newest',
      page: sp.get('page') || 1,
      limit: sp.get('limit') || 12,
      featured: sp.get('featured') === 'true',
    });
    return json(result);
  } catch (err) {
    return handleError(err);
  }
}

// Admin: create product
export async function POST(request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const data = productSchema.parse(await readJson(request));
    await connectDB();

    if (!(await Category.exists({ _id: data.category }))) {
      return json({ error: 'Please choose a valid category.', fields: { category: 'Choose a category' } }, 400);
    }

    const slug = await uniqueSlug(Product, data.name);
    const product = await Product.create({ ...data, slug });
    revalidatePath('/', 'layout');
    return json({ product: plain(product) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
