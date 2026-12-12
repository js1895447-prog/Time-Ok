import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/db';
import Admin from '@/models/Admin';
import { handleError, json, readJson, requireAdmin } from '@/lib/api';
import { passwordSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const { error, admin: session } = await requireAdmin();
    if (error) return error;

    const { current, next } = passwordSchema.parse(await readJson(request));
    await connectDB();
    const admin = await Admin.findById(session.sub);
    if (!admin) return json({ error: 'Account not found.' }, 404);

    const ok = await bcrypt.compare(current, admin.passwordHash);
    if (!ok) return json({ error: 'Current password is incorrect.', fields: { current: 'Incorrect password' } }, 400);

    admin.passwordHash = await bcrypt.hash(next, 12);
    await admin.save();
    return json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
