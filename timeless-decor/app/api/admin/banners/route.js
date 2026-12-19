import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Banner from '@/models/Banner';
import { plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const bannerSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(300).default(''),
  image: z.object({
    url: z.string().refine((value) => value.startsWith('/uploads/') || /^https:\/\//i.test(value)),
    publicId: z.string().optional(),
  }),
  href: z.string().trim().max(300).refine((value) => !value || (value.startsWith('/') && !value.startsWith('//')) || /^https?:\/\//i.test(value), 'Use a site path or an http(s) URL').default(''),
  active: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(10000).default(0),
  placement: z.enum(['homepage', 'collection']).default('homepage'),
});

export async function POST(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const data = bannerSchema.parse(await readJson(request));
    await connectDB();
    const banner = await Banner.create(data);
    return json({ banner: plain(banner) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
