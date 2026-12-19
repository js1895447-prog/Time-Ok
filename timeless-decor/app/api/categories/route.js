import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import { getCategories, plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';
import { categorySchema } from '@/lib/validators';
import { uniqueSlug } from '@/lib/slug';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return json({ categories: await getCategories({ withCounts: true }) });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;

    const data = categorySchema.parse(await readJson(request));
    await connectDB();
    const slug = await uniqueSlug(Category, data.name);
    const category = await Category.create({ ...data, slug });
    revalidatePath('/', 'layout');
    return json({ category: plain(category) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
