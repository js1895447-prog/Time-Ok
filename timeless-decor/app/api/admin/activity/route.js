import { connectDB } from '@/lib/db';
import AdminActivity from '@/models/AdminActivity';
import { plain } from '@/lib/data';
import { handleError, json, requireAdmin } from '@/lib/api';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectDB();
    const activity = await AdminActivity.find().sort({ createdAt: -1 }).limit(100).populate('admin', 'name email').lean();
    return json({ activity: plain(activity) });
  } catch (err) {
    return handleError(err);
  }
}
