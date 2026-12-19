import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';
import { categoryUpdateSchema } from '@/lib/validators';
import { removedPublicIds } from '@/lib/cloudinary';
import { deleteUnreferencedImages } from '@/lib/image-cleanup';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Category not found.' }, 404);

    const data = categoryUpdateSchema.parse(await readJson(request));
    await connectDB();
    const category = await Category.findById(id);
    if (!category) return json({ error: 'Category not found.' }, 404);

    const oldImages = category.image ? [category.image] : [];
    category.set(data);
    await category.save();

    if ('image' in data) await deleteUnreferencedImages(removedPublicIds(oldImages, data.image ? [data.image] : []));

    revalidatePath('/', 'layout');
    return json({ category: plain(category) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Category not found.' }, 404);

    await connectDB();
    const inUse = await Product.countDocuments({ category: id });
    if (inUse > 0) {
      return json(
        { error: `This category still has ${inUse} product${inUse === 1 ? '' : 's'}. Move or delete them first.` },
        409
      );
    }
    const category = await Category.findByIdAndDelete(id);
    if (!category) return json({ error: 'Category not found.' }, 404);
    if (category.image?.publicId) await deleteUnreferencedImages([category.image.publicId]);

    revalidatePath('/', 'layout');
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
