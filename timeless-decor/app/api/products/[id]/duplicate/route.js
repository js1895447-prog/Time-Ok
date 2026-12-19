import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import { handleError, isObjectId, json, requireAdmin } from '@/lib/api';
import { uniqueSlug } from '@/lib/slug';
import { plain } from '@/lib/data';
import AdminActivity from '@/models/AdminActivity';

export const runtime = 'nodejs';

export async function POST(_request, { params }) {
  try {
    const { error, admin } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Product not found.' }, 404);
    await connectDB();
    const source = await Product.findById(id).lean();
    if (!source) return json({ error: 'Product not found.' }, 404);
    const name = `${source.name} (Copy)`.slice(0, 120);
    const slug = await uniqueSlug(Product, name);
    const duplicate = await Product.create({
      ...source,
      _id: undefined,
      name,
      slug,
      status: 'draft',
      stock: 0,
      views: 0,
      featured: false,
      bestseller: false,
      trending: false,
    });
    await AdminActivity.create({
      admin: admin.sub,
      action: 'Duplicated a product',
      targetType: 'Product',
      targetId: String(duplicate._id),
      details: duplicate.name,
    });
    revalidatePath('/', 'layout');
    return json({ product: plain(duplicate) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
