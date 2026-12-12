import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Enquiry from '@/models/Enquiry';
import { getProductById, plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';
import { productUpdateSchema } from '@/lib/validators';
import { deleteImages, removedPublicIds } from '@/lib/cloudinary';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Product not found.' }, 404);
    const product = await getProductById(id);
    if (!product) return json({ error: 'Product not found.' }, 404);
    return json({ product });
  } catch (err) {
    return handleError(err);
  }
}

export async function PUT(request, { params }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Product not found.' }, 404);

    const data = productUpdateSchema.parse(await readJson(request));
    await connectDB();

    const existing = await Product.findById(id);
    if (!existing) return json({ error: 'Product not found.' }, 404);

    if (data.category && !(await Category.exists({ _id: data.category }))) {
      return json({ error: 'Please choose a valid category.', fields: { category: 'Choose a category' } }, 400);
    }

    const oldImages = existing.images.map((i) => ({ url: i.url, publicId: i.publicId }));
    existing.set(data); // slug is intentionally kept stable so shared links never break
    await existing.save();

    if (data.images) await deleteImages(removedPublicIds(oldImages, data.images));

    revalidatePath('/', 'layout');
    return json({ product: plain(existing) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Product not found.' }, 404);

    await connectDB();
    const product = await Product.findByIdAndDelete(id);
    if (!product) return json({ error: 'Product not found.' }, 404);

    await deleteImages(product.images.map((i) => i.publicId));
    await Enquiry.updateMany({ product: product._id }, { $set: { product: null } });

    revalidatePath('/', 'layout');
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
