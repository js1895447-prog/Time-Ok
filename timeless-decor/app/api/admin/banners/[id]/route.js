import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Banner from '@/models/Banner';
import { plain } from '@/lib/data';
import { deleteUnreferencedImages } from '@/lib/image-cleanup';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
const updateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(300).optional(),
  image: z.object({
    url: z.string().refine((value) => value.startsWith('/uploads/') || /^https:\/\//i.test(value)),
    publicId: z.string().optional(),
  }).optional(),
  href: z.string().trim().max(300).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')) || /^https?:\/\//i.test(value), 'Use a site path or an http(s) URL').optional(),
  active: z.boolean().optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  placement: z.enum(['homepage', 'collection']).optional(),
});

export async function PATCH(request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Banner not found.' }, 404);
    const data = updateSchema.parse(await readJson(request));
    await connectDB();
    const existing = await Banner.findById(id);
    if (!existing) return json({ error: 'Banner not found.' }, 404);
    const oldPublicId = existing.image?.publicId;
    existing.set(data);
    await existing.save();
    if (data.image && oldPublicId && oldPublicId !== data.image.publicId) {
      await deleteUnreferencedImages([oldPublicId]);
    }
    return json({ banner: plain(existing) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Banner not found.' }, 404);
    await connectDB();
    const banner = await Banner.findByIdAndDelete(id);
    if (!banner) return json({ error: 'Banner not found.' }, 404);
    if (banner.image?.publicId) await deleteUnreferencedImages([banner.image.publicId]);
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
