import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Faq from '@/models/Faq';
import { plain } from '@/lib/data';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const faqSchema = z.object({
  question: z.string().trim().min(3).max(240),
  answer: z.string().trim().min(3).max(2000),
  order: z.coerce.number().int().min(0).max(10000).default(0),
  active: z.boolean().default(true),
});

export async function POST(request) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const data = faqSchema.parse(await readJson(request));
    await connectDB();
    const faq = await Faq.create(data);
    return json({ faq: plain(faq) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
