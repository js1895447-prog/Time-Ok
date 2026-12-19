import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Faq from '@/models/Faq';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
const updateSchema = z.object({
  question: z.string().trim().min(3).max(240).optional(),
  answer: z.string().trim().min(3).max(2000).optional(),
  order: z.coerce.number().int().min(0).max(10000).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'FAQ not found.' }, 404);
    const data = updateSchema.parse(await readJson(request));
    await connectDB();
    const faq = await Faq.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!faq) return json({ error: 'FAQ not found.' }, 404);
    return json({ faq: plain(faq) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { error } = await requireAdmin({ roles: ['owner', 'manager'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'FAQ not found.' }, 404);
    await connectDB();
    const faq = await Faq.findByIdAndDelete(id);
    if (!faq) return json({ error: 'FAQ not found.' }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
