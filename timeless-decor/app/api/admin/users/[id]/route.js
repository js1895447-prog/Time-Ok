import { z } from 'zod';
import { connectDB } from '@/lib/db';
import Admin from '@/models/Admin';
import { plain } from '@/lib/data';
import { handleError, isObjectId, json, readJson, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';

const updateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: z.enum(['owner', 'manager', 'staff']).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(request, { params }) {
  try {
    const { error, admin } = await requireAdmin({ roles: ['owner'] });
    if (error) return error;
    const { id } = await params;
    if (!isObjectId(id)) return json({ error: 'Admin user not found.' }, 404);
    const data = updateSchema.parse(await readJson(request));
    if (String(admin.sub) === id && data.isActive === false) {
      return json({ error: 'You cannot deactivate your own account.' }, 400);
    }
    await connectDB();
    const user = await Admin.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .select('name email role isActive createdAt')
      .lean();
    if (!user) return json({ error: 'Admin user not found.' }, 404);
    return json({ user: plain(user) });
  } catch (err) {
    return handleError(err);
  }
}
